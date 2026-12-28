import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../main.dart';

class FeedScreen extends ConsumerStatefulWidget {
  const FeedScreen({super.key});

  @override
  ConsumerState<FeedScreen> createState() => _FeedScreenState();
}

class _FeedScreenState extends ConsumerState<FeedScreen> {
  List<dynamic> _posts = [];
  List<dynamic> _stories = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final api = ref.read(apiClientProvider);
      final feedRes = await api.get('/feed');
      final storiesRes = await api.get('/stories');
      if (!mounted) return;
      setState(() {
        _posts = (feedRes['items'] as List<dynamic>?) ?? [];
        _stories = (storiesRes['items'] as List<dynamic>?) ?? [];
      });
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('DingDong'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _load),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              children: [
                if (_stories.isNotEmpty)
                  SizedBox(
                    height: 92,
                    child: ListView.builder(
                      scrollDirection: Axis.horizontal,
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      itemCount: _stories.length,
                      itemBuilder: (context, index) {
                        final s = _stories[index] as Map<String, dynamic>;
                        final author = (s['author_name'] as String?) ?? 'User';
                        return Padding(
                          padding: const EdgeInsets.only(right: 12),
                          child: Column(
                            children: [
                              CircleAvatar(radius: 26, child: Text(author[0].toUpperCase())),
                              const SizedBox(height: 4),
                              Text(author, style: const TextStyle(fontSize: 11)),
                            ],
                          ),
                        );
                      },
                    ),
                  ),
                for (final item in _posts)
                  Card(
                    margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    child: ListTile(
                      title: Text((item['author_name'] as String?) ?? 'User'),
                      subtitle: Text((item['caption'] as String?) ?? '[${item['kind']}]'),
                      trailing: Text('${item['likes_count'] ?? 0} ♥'),
                    ),
                  ),
              ],
            ),
    );
  }
}
