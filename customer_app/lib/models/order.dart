import 'restaurant.dart';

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
    // Handle both String and num for price (Prisma Decimal returns String)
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
  final String paymentMethod;
  final String paymentStatus;
  final double subtotal;
  final double deliveryFee;
  final double total;
  final Map<String, dynamic> deliveryAddress;
  final String? notes;
  final String placedAt;
  final String? deliveredAt;
  final List<OrderItem> items;
  final Restaurant? restaurant;

  Order({
    required this.id,
    required this.orderNumber,
    required this.status,
    required this.paymentMethod,
    required this.paymentStatus,
    required this.subtotal,
    required this.deliveryFee,
    required this.total,
    required this.deliveryAddress,
    this.notes,
    required this.placedAt,
    this.deliveredAt,
    required this.items,
    this.restaurant,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    final itemsList = json['items'] as List?;
    final items = itemsList?.map((item) => OrderItem.fromJson(item)).toList() ?? [];

    // Handle both String and num for price/fee (Prisma Decimal returns String)
    double parseDynamic(dynamic value) {
      if (value is num) return value.toDouble();
      if (value is String) return double.tryParse(value) ?? 0.0;
      return 0.0;
    }

    return Order(
      id: json['id'] as String,
      orderNumber: json['orderNumber'] as String,
      status: json['status'] as String,
      paymentMethod: json['paymentMethod'] as String,
      paymentStatus: json['paymentStatus'] as String,
      subtotal: parseDynamic(json['subtotal']),
      deliveryFee: parseDynamic(json['deliveryFee']),
      total: parseDynamic(json['total']),
      deliveryAddress: json['deliveryAddress'] as Map<String, dynamic>,
      notes: json['notes'] as String?,
      placedAt: json['placedAt'] as String,
      deliveredAt: json['deliveredAt'] as String?,
      items: items,
      restaurant: json['restaurant'] != null
          ? Restaurant.fromJson(json['restaurant'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'orderNumber': orderNumber,
      'status': status,
      'paymentMethod': paymentMethod,
      'paymentStatus': paymentStatus,
      'subtotal': subtotal,
      'deliveryFee': deliveryFee,
      'total': total,
      'deliveryAddress': deliveryAddress,
      'notes': notes,
      'placedAt': placedAt,
      'deliveredAt': deliveredAt,
      'items': items.map((item) => item.toJson()).toList(),
      'restaurant': restaurant?.toJson(),
    };
  }
}
