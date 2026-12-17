class OrderItem {
  final String id;
  final String itemName;
  final double unitPrice;
  final int quantity;
  final double lineTotal;

  OrderItem({
    required this.id,
    required this.itemName,
    required this.unitPrice,
    required this.quantity,
    required this.lineTotal,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    // Handle both String and num for prices (Prisma Decimal returns String)
    double parseDynamic(dynamic value) {
      if (value is num) return value.toDouble();
      if (value is String) return double.tryParse(value) ?? 0.0;
      return 0.0;
    }

    return OrderItem(
      id: json['id'] as String,
      itemName: json['itemName'] as String,
      unitPrice: parseDynamic(json['unitPrice']),
      quantity: json['quantity'] as int,
      lineTotal: parseDynamic(json['lineTotal']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'itemName': itemName,
      'unitPrice': unitPrice,
      'quantity': quantity,
      'lineTotal': lineTotal,
    };
  }
}

class Order {
  final String id;
  final String orderNumber;
  final String status;
  final double total;
  final String placedAt;
  final List<OrderItem> items;
  final Map<String, dynamic>? customer;
  final Map<String, dynamic>? restaurant;

  Order({
    required this.id,
    required this.orderNumber,
    required this.status,
    required this.total,
    required this.placedAt,
    required this.items,
    this.customer,
    this.restaurant,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    final itemsList = json['items'] as List?;
    final items = itemsList?.map((item) => OrderItem.fromJson(item)).toList() ?? [];

    // Handle both String and num for total (Prisma Decimal returns String)
    double parseDynamic(dynamic value) {
      if (value is num) return value.toDouble();
      if (value is String) return double.tryParse(value) ?? 0.0;
      return 0.0;
    }

    return Order(
      id: json['id'] as String,
      orderNumber: json['orderNumber'] as String,
      status: json['status'] as String,
      total: parseDynamic(json['total']),
      placedAt: json['placedAt'] as String,
      items: items,
      customer: json['customer'] as Map<String, dynamic>?,
      restaurant: json['restaurant'] as Map<String, dynamic>?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'orderNumber': orderNumber,
      'status': status,
      'total': total,
      'placedAt': placedAt,
      'items': items.map((item) => item.toJson()).toList(),
      'customer': customer,
      'restaurant': restaurant,
    };
  }
}
