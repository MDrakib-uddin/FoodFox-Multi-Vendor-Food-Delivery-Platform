import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:image_picker/image_picker.dart';

import '../models/restaurant.dart';
import '../services/api_service.dart';
import '../providers/auth_provider.dart';

class RestaurantScreen extends StatefulWidget {
  const RestaurantScreen({super.key, this.onManageMenu, this.onAddMenuItem});

  /// Opens the Menu tab (item list).
  final VoidCallback? onManageMenu;

  /// Opens the Menu tab and the add-item dialog (with image picker).
  final VoidCallback? onAddMenuItem;

  @override
  State<RestaurantScreen> createState() => _RestaurantScreenState();
}

class _RestaurantScreenState extends State<RestaurantScreen> {
  Restaurant? _restaurant;
  bool _isLoading = true;
  final ImagePicker _imagePicker = ImagePicker();
  String? _selectedImageUrl;

  ApiService get _apiService => context.read<AuthProvider>().apiService;

  @override
  void initState() {
    super.initState();
    _loadRestaurant();
  }

  Future<void> _loadRestaurant() async {
    setState(() {
      _isLoading = true;
    });

    try {
      print('Fetching restaurant...');
      final restaurant = await _apiService.getRestaurant();
      print('Restaurant fetched: $restaurant');
      setState(() {
        _restaurant = restaurant;
        _isLoading = false;
      });
    } catch (e) {
      print('Error fetching restaurant: $e');
      // If restaurant not found, that's okay - just show null
      setState(() {
        _restaurant = null;
        _isLoading = false;
      });
    }
  }

  Future<void> _pickImage() async {
    try {
      final XFile? image = await _imagePicker.pickImage(
        source: ImageSource.gallery,
        imageQuality: 85,
      );

      if (image != null) {
        final response = await _apiService.uploadImageXFile(image);
        if (response['success'] == true) {
          setState(() {
            _selectedImageUrl = response['imageUrl'] as String?;
          });
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Image uploaded successfully')),
          );
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text('Failed to upload image: $e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_restaurant == null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.store, size: 64, color: Colors.grey),
            const SizedBox(height: 16),
            const Text('No restaurant found', style: TextStyle(fontSize: 18)),
            const SizedBox(height: 8),
            const Text(
              'Create your restaurant to start selling',
              style: TextStyle(fontSize: 14, color: Colors.grey),
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () => _showCreateRestaurantDialog(),
              child: const Text('Create Restaurant'),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _loadRestaurant,
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (_restaurant!.imageUrl != null) ...[
                      Stack(
                        children: [
                          ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              ApiService.getImageUrl(_restaurant!.imageUrl),
                              width: double.infinity,
                              height: 200,
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return Container(
                                  width: double.infinity,
                                  height: 200,
                                  color: Colors.grey[300],
                                  child: const Icon(Icons.restaurant, size: 64),
                                );
                              },
                            ),
                          ),
                          Positioned(
                            top: 8,
                            right: 8,
                            child: IconButton(
                              icon: const Icon(Icons.edit, color: Colors.white),
                              style: IconButton.styleFrom(
                                backgroundColor: Colors.black54,
                              ),
                              onPressed: () async {
                                try {
                                  final XFile? image = await _imagePicker
                                      .pickImage(
                                        source: ImageSource.gallery,
                                        imageQuality: 85,
                                      );

                                  if (image != null) {
                                    final response = await _apiService
                                        .uploadImageXFile(image);
                                    if (response['success'] == true) {
                                      await _apiService.updateRestaurantImage(
                                        response['imageUrl'] as String,
                                      );
                                      _loadRestaurant();
                                      ScaffoldMessenger.of(
                                        context,
                                      ).showSnackBar(
                                        const SnackBar(
                                          content: Text('Cover image updated'),
                                        ),
                                      );
                                    }
                                  }
                                } catch (e) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text(
                                        'Failed to update image: $e',
                                      ),
                                    ),
                                  );
                                }
                              },
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                    ],
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            _restaurant!.name,
                            style: const TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                        Row(
                          children: [
                            Chip(
                              label: Text(_restaurant!.status),
                              backgroundColor: _restaurant!.status == 'APPROVED'
                                  ? Colors.green
                                  : Colors.orange,
                              labelStyle: const TextStyle(color: Colors.white),
                            ),
                            IconButton(
                              icon: const Icon(Icons.edit),
                              onPressed: () => _showEditRestaurantDialog(),
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete, color: Colors.red),
                              onPressed: () => _showDeleteRestaurantDialog(),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    if (_restaurant!.description != null) ...[
                      Text(
                        _restaurant!.description!,
                        style: const TextStyle(fontSize: 16),
                      ),
                      const SizedBox(height: 16),
                    ],
                    Row(
                      children: [
                        const Icon(Icons.location_on),
                        const SizedBox(width: 8),
                        Expanded(child: Text(_restaurant!.address)),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        const Icon(Icons.delivery_dining),
                        const SizedBox(width: 8),
                        Text(
                          'Delivery Fee: \$${_restaurant!.deliveryFee.toStringAsFixed(2)}',
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.shopping_cart),
                        const SizedBox(width: 8),
                        Text(
                          'Minimum Order: \$${_restaurant!.minimumOrder.toStringAsFixed(2)}',
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    SwitchListTile(
                      title: const Text('Restaurant Open'),
                      subtitle: const Text('Toggle to open/close restaurant'),
                      value: _restaurant!.isOpen,
                      onChanged: _restaurant!.status != 'APPROVED'
                          ? null
                          : (value) async {
                              try {
                                await _apiService.toggleRestaurantOpen(value);
                                _loadRestaurant();
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text(
                                      value
                                          ? 'Restaurant opened'
                                          : 'Restaurant closed',
                                    ),
                                  ),
                                );
                              } catch (e) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text('Failed: $e')),
                                );
                              }
                            },
                    ),
                  ],
                ),
              ),
            ),
            if (_restaurant!.status == 'APPROVED' &&
                widget.onManageMenu != null) ...[
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Row(
                        children: [
                          Icon(Icons.restaurant_menu, color: Colors.green),
                          SizedBox(width: 8),
                          Text(
                            'Menu management',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Add pizza, drinks, and other items with photos from the Menu tab, or use the button below.',
                        style: TextStyle(color: Colors.grey),
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton.icon(
                        onPressed: widget.onAddMenuItem ?? widget.onManageMenu,
                        icon: const Icon(Icons.add_photo_alternate),
                        label: const Text('Add menu item with image'),
                      ),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: widget.onManageMenu,
                        icon: const Icon(Icons.restaurant_menu),
                        label: const Text('Go to Menu tab'),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  void _showCreateRestaurantDialog() {
    final nameController = TextEditingController();
    final addressController = TextEditingController();
    final deliveryFeeController = TextEditingController(text: '5.00');
    final minimumOrderController = TextEditingController(text: '10.00');
    String? dialogImageUrl;

    showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Create Restaurant'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                GestureDetector(
                  onTap: () async {
                    try {
                      final XFile? image = await _imagePicker.pickImage(
                        source: ImageSource.gallery,
                        imageQuality: 85,
                      );

                      if (image != null) {
                        final response = await _apiService.uploadImageXFile(
                          image,
                        );
                        if (response['success'] == true) {
                          setDialogState(() {
                            dialogImageUrl = response['imageUrl'] as String?;
                          });
                        }
                      }
                    } catch (e) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text('Failed to upload image: $e')),
                      );
                    }
                  },
                  child: Container(
                    width: double.infinity,
                    height: 150,
                    decoration: BoxDecoration(
                      color: Colors.grey[200],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.grey),
                    ),
                    child: dialogImageUrl != null
                        ? ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              ApiService.getImageUrl(dialogImageUrl),
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return const Center(
                                  child: Icon(Icons.restaurant, size: 64),
                                );
                              },
                            ),
                          )
                        : const Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.add_photo_alternate, size: 48),
                                SizedBox(height: 8),
                                Text('Tap to add cover image'),
                              ],
                            ),
                          ),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: nameController,
                  decoration: const InputDecoration(
                    labelText: 'Restaurant Name',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: addressController,
                  decoration: const InputDecoration(
                    labelText: 'Address',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 2,
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: deliveryFeeController,
                  decoration: const InputDecoration(
                    labelText: 'Delivery Fee',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: minimumOrderController,
                  decoration: const InputDecoration(
                    labelText: 'Minimum Order',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (nameController.text.isEmpty ||
                    addressController.text.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Please fill all fields')),
                  );
                  return;
                }

                try {
                  print('Creating restaurant with:');
                  print('Name: ${nameController.text.trim()}');
                  print('Address: ${addressController.text.trim()}');
                  print(
                    'Delivery Fee: ${double.tryParse(deliveryFeeController.text) ?? 5.0}',
                  );
                  print(
                    'Minimum Order: ${double.tryParse(minimumOrderController.text) ?? 10.0}',
                  );
                  print('Image URL: $dialogImageUrl');

                  await _apiService.createRestaurant(
                    name: nameController.text.trim(),
                    address: addressController.text.trim(),
                    deliveryFee:
                        double.tryParse(deliveryFeeController.text) ?? 5.0,
                    minimumOrder:
                        double.tryParse(minimumOrderController.text) ?? 10.0,
                    imageUrl: dialogImageUrl,
                  );

                  if (mounted) {
                    Navigator.pop(context);
                    _loadRestaurant();
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Restaurant created successfully'),
                      ),
                    );
                  }
                } catch (e) {
                  print('Error creating restaurant: $e');
                  if (mounted) {
                    ScaffoldMessenger.of(context)
                        .showSnackBar(SnackBar(content: Text('Failed: $e')));
                  }
                }
              },
              child: const Text('Create'),
            ),
          ],
        ),
      ),
    );
  }

  void _showEditRestaurantDialog() {
    final nameController = TextEditingController(text: _restaurant!.name);
    final addressController = TextEditingController(text: _restaurant!.address);
    final deliveryFeeController = TextEditingController(
      text: _restaurant!.deliveryFee.toString(),
    );
    final minimumOrderController = TextEditingController(
      text: _restaurant!.minimumOrder.toString(),
    );
    String? dialogImageUrl = _restaurant!.imageUrl;

    showDialog(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          title: const Text('Edit Restaurant'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                GestureDetector(
                  onTap: () async {
                    try {
                      final XFile? image = await _imagePicker.pickImage(
                        source: ImageSource.gallery,
                        imageQuality: 85,
                      );

                      if (image != null) {
                        final response = await _apiService.uploadImageXFile(
                          image,
                        );
                        if (response['success'] == true) {
                          setDialogState(() {
                            dialogImageUrl = response['imageUrl'] as String?;
                          });
                        }
                      }
                    } catch (e) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text('Failed to upload image: $e')),
                      );
                    }
                  },
                  child: Container(
                    width: double.infinity,
                    height: 150,
                    decoration: BoxDecoration(
                      color: Colors.grey[200],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.grey),
                    ),
                    child: dialogImageUrl != null
                        ? ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              ApiService.getImageUrl(dialogImageUrl),
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return const Center(
                                  child: Icon(Icons.restaurant, size: 64),
                                );
                              },
                            ),
                          )
                        : const Center(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.add_photo_alternate, size: 48),
                                SizedBox(height: 8),
                                Text('Tap to add cover image'),
                              ],
                            ),
                          ),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: nameController,
                  decoration: const InputDecoration(
                    labelText: 'Restaurant Name',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: addressController,
                  decoration: const InputDecoration(
                    labelText: 'Address',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 2,
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: deliveryFeeController,
                  decoration: const InputDecoration(
                    labelText: 'Delivery Fee',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: minimumOrderController,
                  decoration: const InputDecoration(
                    labelText: 'Minimum Order',
                    border: OutlineInputBorder(),
                  ),
                  keyboardType: TextInputType.number,
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () async {
                if (nameController.text.isEmpty ||
                    addressController.text.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Please fill all fields')),
                  );
                  return;
                }

                try {
                  await _apiService.updateRestaurant(
                    name: nameController.text.trim(),
                    address: addressController.text.trim(),
                    deliveryFee:
                        double.tryParse(deliveryFeeController.text) ??
                        _restaurant!.deliveryFee,
                    minimumOrder:
                        double.tryParse(minimumOrderController.text) ??
                        _restaurant!.minimumOrder,
                    imageUrl: dialogImageUrl,
                  );

                  if (mounted) {
                    Navigator.pop(context);
                    _loadRestaurant();
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Restaurant updated successfully'),
                      ),
                    );
                  }
                } catch (e) {
                  if (mounted) {
                    ScaffoldMessenger.of(context)
                        .showSnackBar(SnackBar(content: Text('Failed: $e')));
                  }
                }
              },
              child: const Text('Update'),
            ),
          ],
        ),
      ),
    );
  }

  void _showDeleteRestaurantDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Restaurant'),
        content: Text(
          'Are you sure you want to delete "${_restaurant!.name}"? This will also delete all menu items.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              try {
                await _apiService.deleteRestaurant();
                if (mounted) {
                  Navigator.pop(context);
                  _loadRestaurant();
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Restaurant deleted successfully'),
                    ),
                  );
                }
              } catch (e) {
                if (mounted) {
                  ScaffoldMessenger.of(context)
                      .showSnackBar(SnackBar(content: Text('Failed: $e')));
                }
              }
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
}
