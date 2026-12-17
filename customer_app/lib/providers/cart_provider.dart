import 'package:flutter/foundation.dart';
import '../models/item.dart';

class CartItem {
  final Item item;
  int quantity;

  CartItem({
    required this.item,
    this.quantity = 1,
  });

  double get total => item.price * quantity;
}

class CartProvider with ChangeNotifier {
  final Map<String, CartItem> _items = {};
  String? _restaurantId;

  Map<String, CartItem> get items => _items;
  int get itemCount => _items.length;
  int get totalQuantity => _items.values.fold(0, (sum, item) => sum + item.quantity);
  double get totalAmount => _items.values.fold(0, (sum, item) => sum + item.total);
  String? get restaurantId => _restaurantId;

  void addItem(Item item, {String? restaurantId}) {
    if (_items.containsKey(item.id)) {
      _items[item.id]!.quantity++;
    } else {
      _items[item.id] = CartItem(item: item);
      // Set restaurantId on first item add
      if (_restaurantId == null && restaurantId != null) {
        _restaurantId = restaurantId;
      }
    }
    notifyListeners();
  }

  void removeItem(String itemId) {
    _items.remove(itemId);
    notifyListeners();
  }

  void updateQuantity(String itemId, int quantity) {
    if (quantity <= 0) {
      _items.remove(itemId);
    } else {
      _items[itemId]!.quantity = quantity;
    }
    notifyListeners();
  }

  void clear() {
    _items.clear();
    notifyListeners();
  }

  List<Map<String, dynamic>> toOrderItems() {
    return _items.values.map((cartItem) {
      return {
        'itemId': cartItem.item.id,
        'quantity': cartItem.quantity,
      };
    }).toList();
  }
}
