import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user.dart';
import '../services/api_service.dart';

class AuthProvider with ChangeNotifier {
  final ApiService _apiService = ApiService();

  User? _user;
  String? _accessToken;
  String? _refreshToken;
  bool _isLoading = false;
  String? _errorMessage;

  User? get user => _user;
  String? get accessToken => _accessToken;
  bool get isAuthenticated => _user != null && _accessToken != null;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  ApiService get apiService => _apiService;

  AuthProvider() {
    _loadCredentials();
  }

  Future<void> _loadCredentials() async {
    final prefs = await SharedPreferences.getInstance();
    _accessToken = prefs.getString('accessToken');
    _refreshToken = prefs.getString('refreshToken');
    _apiService.setAccessToken(_accessToken);

    if (_accessToken != null) {
      try {
        await fetchProfile();
      } catch (e) {
        await logout();
      }
    }
  }

  Future<void> _saveCredentials() async {
    final prefs = await SharedPreferences.getInstance();
    if (_accessToken != null) {
      await prefs.setString('accessToken', _accessToken!);
    } else {
      await prefs.remove('accessToken');
    }

    if (_refreshToken != null) {
      await prefs.setString('refreshToken', _refreshToken!);
    } else {
      await prefs.remove('refreshToken');
    }
  }

  Future<void> _clearCredentials() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('accessToken');
    await prefs.remove('refreshToken');
  }

  Future<bool> register({
    required String name,
    required String email,
    required String password,
    required String phone,
    required String businessName,
    required String address,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiService.register(
        name: name,
        email: email,
        password: password,
        phone: phone,
        businessName: businessName,
        address: address,
      );

      if (response['success'] == true) {
        _user = User.fromJson(response['user']);
        _accessToken = response['accessToken'];
        _refreshToken = response['refreshToken'];
        _apiService.setAccessToken(_accessToken);
        await _saveCredentials();
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _errorMessage = response['message'] ?? 'Registration failed';
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<bool> login({
    required String email,
    required String password,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _apiService.login(
        email: email,
        password: password,
      );

      if (response['success'] == true) {
        _user = User.fromJson(response['user']);
        _accessToken = response['accessToken'];
        _refreshToken = response['refreshToken'];
        _apiService.setAccessToken(_accessToken);
        await _saveCredentials();
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _errorMessage = response['message'] ?? 'Login failed';
        _isLoading = false;
        notifyListeners();
        return false;
      }
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  Future<void> fetchProfile() async {
    try {
      final response = await _apiService.getProfile();
      if (response['success'] == true) {
        _user = User.fromJson(response['user']);
        notifyListeners();
      }
    } catch (e) {
      throw e;
    }
  }

  Future<void> logout() async {
    try {
      if (_refreshToken != null) {
        await _apiService.logout(refreshToken: _refreshToken!);
      }
    } catch (e) {
      // Ignore logout errors
    } finally {
      _user = null;
      _accessToken = null;
      _refreshToken = null;
      _apiService.setAccessToken(null);
      await _clearCredentials();
      notifyListeners();
    }
  }

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}
