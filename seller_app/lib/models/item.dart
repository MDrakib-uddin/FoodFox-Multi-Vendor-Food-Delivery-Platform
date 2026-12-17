class Item {
  final String id;
  final String name;
  final String? description;
  final String? imageUrl;
  final double price;
  final String status;

  Item({
    required this.id,
    required this.name,
    this.description,
    this.imageUrl,
    required this.price,
    required this.status,
  });

  factory Item.fromJson(Map<String, dynamic> json) {
    // Handle both String and num for price (Prisma Decimal returns String)
    final priceValue = json['price'];
    double parseDynamic(dynamic value) {
      if (value is num) return value.toDouble();
      if (value is String) return double.tryParse(value) ?? 0.0;
      return 0.0;
    }

    return Item(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      imageUrl: json['imageUrl'] as String?,
      price: parseDynamic(priceValue),
      status: json['status'] as String,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'imageUrl': imageUrl,
      'price': price,
      'status': status,
    };
  }
}
