import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import 'package:image_picker/image_picker.dart';

import '../models/user.dart';
import '../models/restaurant.dart';
import '../models/item.dart';
import '../models/order.dart';

class ApiService {
  //static const String baseUrl = 'http://10.0.2.2:3000'; // For Android emulator
  // static const String baseUrl = 'http://192.168.0.114:3000'; // For web (network IP)
  static const String baseUrl = 'http://localhost:3000'; // For web (localhost)
  //static const String baseUrl = 'http://localhost:3000'; // For real device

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

  Future<Map<String, dynamic>> register({
    required String name,
    required String email,
    required String password,
    required String phone,
    required String businessName,
    required String address,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/auth/seller'),
      headers: _getHeaders(includeAuth: false),
      body: jsonEncode({
        'name': name,
        'email': email,
        'password': password,
        'phone': phone,
        'businessName': businessName,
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

  Future<Map<String, dynamic>> createRestaurant({
    required String name,
    String? description,
    String? imageUrl,
    required String address,
    double? latitude,
    double? longitude,
    required double deliveryFee,
    required double minimumOrder,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/seller/restaurants'),
      headers: _getHeaders(),
      body: jsonEncode({
        'name': name,
        'description': description,
        'imageUrl': imageUrl,
        'address': address,
        'latitude': latitude,
        'longitude': longitude,
        'deliveryFee': deliveryFee,
        'minimumOrder': minimumOrder,
      }),
    );

    return _handleResponse(response);
  }

  Future<Restaurant?> getRestaurant() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/seller/restaurants'),
      headers: _getHeaders(),
    );

    print('Restaurant API response status: ${response.statusCode}');
    print('Restaurant API response body: ${response.body}');

    final data = _handleResponse(response);
    print('Parsed data: $data');

    if (data['success'] == true && data['restaurant'] != null) {
      print('Attempting to parse restaurant...');
      try {
        final restaurant = Restaurant.fromJson(data['restaurant']);
        print('Restaurant parsed successfully: ${restaurant.name}');
        return restaurant;
      } catch (e) {
        print('Error parsing restaurant: $e');
        print('Restaurant data: ${data['restaurant']}');
        rethrow;
      }
    }
    print('Restaurant not found in response');
    return null;
  }

  Future<Map<String, dynamic>> toggleRestaurantOpen(bool isOpen) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/api/v1/seller/restaurants'),
      headers: _getHeaders(),
      body: jsonEncode({'isOpen': isOpen}),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> updateRestaurantImage(String imageUrl) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/api/v1/seller/restaurants'),
      headers: _getHeaders(),
      body: jsonEncode({'imageUrl': imageUrl}),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> updateRestaurant({
    String? name,
    String? description,
    String? imageUrl,
    String? address,
    double? latitude,
    double? longitude,
    double? deliveryFee,
    double? minimumOrder,
    bool? isOpen,
  }) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/api/v1/seller/restaurants'),
      headers: _getHeaders(),
      body: jsonEncode({
        if (name != null) 'name': name,
        if (description != null) 'description': description,
        if (imageUrl != null) 'imageUrl': imageUrl,
        if (address != null) 'address': address,
        if (latitude != null) 'latitude': latitude,
        if (longitude != null) 'longitude': longitude,
        if (deliveryFee != null) 'deliveryFee': deliveryFee,
        if (minimumOrder != null) 'minimumOrder': minimumOrder,
        if (isOpen != null) 'isOpen': isOpen,
      }),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> deleteRestaurant() async {
    final response = await http.delete(
      Uri.parse('$baseUrl/api/v1/seller/restaurants'),
      headers: _getHeaders(),
    );

    return _handleResponse(response);
  }

  MediaType _contentTypeForImage(XFile imageFile, String filename) {
    final mime = imageFile.mimeType?.trim();
    if (mime != null && mime.isNotEmpty) {
      try {
        return MediaType.parse(mime);
      } catch (_) {
        // fall through to extension guess
      }
    }

    final lower = filename.toLowerCase();
    if (lower.endsWith('.png')) {
      return MediaType('image', 'png');
    }
    if (lower.endsWith('.webp')) {
      return MediaType('image', 'webp');
    }
    return MediaType('image', 'jpeg');
  }

  Future<Map<String, dynamic>> uploadImageXFile(XFile imageFile) async {
    final request = http.MultipartRequest(
      'POST',
      Uri.parse('$baseUrl/api/v1/seller/upload'),
    );

    request.headers['Authorization'] = 'Bearer $_accessToken';

    final bytes = await imageFile.readAsBytes();
    var filename = imageFile.name.isNotEmpty
        ? imageFile.name
        : imageFile.path.split('/').last.split('\\').last;
    if (filename.isEmpty || !filename.contains('.')) {
      final ext = imageFile.mimeType?.contains('png') == true
          ? 'png'
          : imageFile.mimeType?.contains('webp') == true
          ? 'webp'
          : 'jpg';
      filename = 'upload.$ext';
    }

    request.files.add(
      http.MultipartFile.fromBytes(
        'file',
        bytes,
        filename: filename,
        contentType: _contentTypeForImage(imageFile, filename),
      ),
    );

    final response = await request.send();
    final responseBody = await response.stream.bytesToString();

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return jsonDecode(responseBody) as Map<String, dynamic>;
    } else {
      final body = jsonDecode(responseBody) as Map<String, dynamic>;
      String errorMessage = body['message']?.toString() ?? 'Upload failed';
      if (body['errors'] != null) {
        errorMessage += ': ${body['errors'].toString()}';
      }
      throw Exception(errorMessage);
    }
  }

  Future<Map<String, dynamic>> createItem({
    required String name,
    String? description,
    String? imageUrl,
    required double price,
    String? menuId,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/v1/seller/items'),
      headers: _getHeaders(),
      body: jsonEncode({
        'name': name,
        'description': description,
        'imageUrl': imageUrl,
        'price': price,
        'menuId': menuId,
      }),
    );

    return _handleResponse(response);
  }

  Future<List<Item>> getItems() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/seller/items'),
      headers: _getHeaders(),
    );

    final data = _handleResponse(response);
    if (data['success'] == true && data['items'] != null) {
      return (data['items'] as List)
          .map((json) => Item.fromJson(json))
          .toList();
    }
    return [];
  }

  Future<Map<String, dynamic>> updateItem({
    required String itemId,
    String? name,
    String? description,
    String? imageUrl,
    double? price,
    String? menuId,
    String? status,
  }) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/api/v1/seller/items?itemId=$itemId'),
      headers: _getHeaders(),
      body: jsonEncode({
        if (name != null) 'name': name,
        if (description != null) 'description': description,
        if (imageUrl != null) 'imageUrl': imageUrl,
        if (price != null) 'price': price,
        if (menuId != null) 'menuId': menuId,
        if (status != null) 'status': status,
      }),
    );

    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> deleteItem(String itemId) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/api/v1/seller/items?itemId=$itemId'),
      headers: _getHeaders(),
    );

    return _handleResponse(response);
  }

  Future<List<Order>> getOrders() async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/v1/seller/orders'),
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
      Uri.parse('$baseUrl/api/v1/seller/orders?orderId=$orderId'),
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
