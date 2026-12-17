import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/user.dart';
import '../models/order.dart';

class ApiService {
  //static const String baseUrl = 'http://10.0.2.2:3000'; // For Android emulator
  //static const String baseUrl = 'http://localhost:3000';
  static const String baseUrl = 'http://localhost:3000'; // For web (localhost)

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

  Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
    required String phone,
    required String address,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/auth/rider'),
      headers: _getHeaders(includeAuth: false),
      body: jsonEncode({
        'name': name,
        'email': email,
        'password': password,
        'phone': phone,
        'address': address,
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

  Future<List<Order>> getAvailableOrders() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/rider/available'),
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

  Future<Map<String, dynamic>> claimOrder({required String orderId}) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/rider/claim'),
      headers: _getHeaders(),
      body: jsonEncode({'orderId': orderId}),
    );

    return _handleResponse(response);
  }

  Future<List<Order>> getMyOrders() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/rider/orders'),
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

  Future<Map<String, dynamic>> updateOrderStatus({
    required String orderId,
    required String status,
  }) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/api/v1/rider/orders?orderId=$orderId'),
      headers: _getHeaders(),
      body: jsonEncode({'status': status}),
    );

    return _handleResponse(response);
  }

  Map<String, dynamic> _handleResponse(http.Response response) {
    final body = jsonDecode(response.body);

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return body;
    } else {
      String errorMessage = body['message'] ?? 'Request failed';
      if (body['errors'] != null) {
        errorMessage += ': ${body['errors'].toString()}';
      }
      throw Exception(errorMessage);
    }
  }
}
