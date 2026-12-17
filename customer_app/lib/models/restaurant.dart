import 'item.dart';

class Restaurant {
  final String id;
  final String name;
  final String? description;
  final String? imageUrl;
  final String address;
  final String status;
  final bool isOpen;
  final double deliveryFee;
  final double minimumOrder;
  final List<Item> items;

  Restaurant({
    required this.id,
    required this.name,
    this.description,
    this.imageUrl,
    required this.address,
    required this.status,
    required this.isOpen,
    required this.deliveryFee,
    required this.minimumOrder,
    required this.items,
  });

  factory Restaurant.fromJson(Map<String, dynamic> json) {
    final itemsList = json['items'] as List?;
    final items = itemsList?.map((item) => Item.fromJson(item)).toList() ?? [];

    // Handle both String and num for price/fee (Prisma Decimal returns String)
    double parseDynamic(dynamic value) {
      if (value is num) return value.toDouble();
      if (value is String) return double.tryParse(value) ?? 0.0;
      return 0.0;
    }

    return Restaurant(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      imageUrl: json['imageUrl'] as String?,
      address: json['address'] as String,
      status: json['status'] as String,
      isOpen: json['isOpen'] as bool,
      deliveryFee: parseDynamic(json['deliveryFee']),
      minimumOrder: parseDynamic(json['minimumOrder']),
      items: items,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'imageUrl': imageUrl,
      'address': address,
      'status': status,
      'isOpen': isOpen,
      'deliveryFee': deliveryFee,
      'minimumOrder': minimumOrder,
      'items': items.map((item) => item.toJson()).toList(),
    };
  }
}
