import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/user.dart';
import '../models/restaurant.dart';
import '../models/order.dart';

class ApiService {
  //static const String baseUrl = 'http://10.0.2.2:3000'; // For Android emulator
  // static const String baseUrl = 'http://192.168.0.114:3000'; // For web (network IP)
  static const String baseUrl = 'http://localhost:3000'; // For web (localhost)
  // static const String baseUrl = 'http://YOUR_IP:3000'; // For real device

  static String getImageUrl(String? imagePath) {
    if (imagePath == null || imagePath.isEmpty) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return '$baseUrl$imagePath';
  }

  String? _accessToken;

  void setAccessToken(String? token) {
    _accessToken = token;
  }

  Map<String, String> _getHeaders({bool includeAuth = true}) {
    final headers = <String, String>{'Content-Type': 'application/json'};

    if (includeAuth && _accessToken != null) {
      headers['Authorization'] = 'Bearer $_accessToken';
    }

    return headers;
  }

  // Auth endpoints
  Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
    required String phone,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/auth/register'),
      headers: _getHeaders(includeAuth: false),
      body: jsonEncode({
        'name': name,
        'email': email,
        'password': password,
        'phone': phone,
      }),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/auth/login'),
      headers: _getHeaders(includeAuth: false),
      body: jsonEncode({'email': email, 'password': password}),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> refresh({required String refreshToken}) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/auth/refresh'),
      headers: _getHeaders(includeAuth: false),
      body: jsonEncode({'refreshToken': refreshToken}),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> logout({required String refreshToken}) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/auth/logout'),
      headers: _getHeaders(includeAuth: false),
      body: jsonEncode({'refreshToken': refreshToken}),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> getProfile() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/auth/me'),
      headers: _getHeaders(),
    );

    return _handleResponse(response);
  }

  // Restaurant endpoints
  Future<List<Restaurant>> getRestaurants() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/restaurants'),
      headers: _getHeaders(),
    );

    final data = _handleResponse(response);
    if (data['success'] == true && data['restaurants'] != null) {
      return (data['restaurants'] as List)
          .map((json) => Restaurant.fromJson(json))
          .toList();
    }
    return [];
  }

  // Order endpoints
  Future<Map<String, dynamic>> createOrder({
    required String restaurantId,
    required List<Map<String, dynamic>> items,
    required Map<String, dynamic> deliveryAddress,
    String? notes,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/orders'),
      headers: _getHeaders(),
      body: jsonEncode({
        'restaurantId': restaurantId,
        'items': items,
        'deliveryAddress': deliveryAddress,
        'notes': notes,
      }),
    );

    return _handleResponse(response);
  }

  Future<List<Order>> getOrders() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/orders'),
      headers: _getHeaders(),
    );

    final data = _handleResponse(response);
    if (data['success'] == true && data['orders'] != null) {
      return (data['orders'] as List)
          .map((json) => Order.fromJson(json))
          .toList();
    }
    return [];
  }

  Map<String, dynamic> _handleResponse(http.Response response) {
    final body = jsonDecode(response.body);

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return body;
    } else {
      throw Exception(body['message'] ?? 'Request failed');
    }
  }
}
