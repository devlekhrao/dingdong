import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../main.dart';
import '../calls/call_screen.dart';

class ChatThreadScreen extends ConsumerStatefulWidget {
  final String conversationId;
  final String title;

  const ChatThreadScreen({
    super.key,
    required this.conversationId,
    required this.title,
  });

  @override
  ConsumerState<ChatThreadScreen> createState() => _ChatThreadScreenState();
}

class _ChatThreadScreenState extends ConsumerState<ChatThreadScreen> {
  final _msgCtrl = TextEditingController();
  List<dynamic> _messages = [];
  bool _viewOnce = false;
  int? _ttlSeconds;

  @override
  void initState() {
    super.initState();
    _loadMessages();
  }

  Future<void> _loadMessages() async {
    final res = await ref
        .read(apiClientProvider)
        .get('/conversations/${widget.conversationId}/messages');
    if (!mounted) return;
    setState(() => _messages = (res['items'] as List<dynamic>?) ?? []);
  }

  Future<void> _sendText() async {
    final text = _msgCtrl.text.trim();
    if (text.isEmpty) return;
    _msgCtrl.clear();

    await ref.read(apiClientProvider).post(
      '/conversations/${widget.conversationId}/messages',
      {
        'kind': 'text',
        'body': text,
        'viewOnce': _viewOnce,
        if (_ttlSeconds != null) 'ttlSeconds': _ttlSeconds,
      },
    );
    await _loadMessages();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title),
        actions: [
          IconButton(
            icon: const Icon(Icons.videocam),
            onPressed: () {
              Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => CallScreen(conversationId: widget.conversationId),
                ),
              );
            },
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              reverse: true,
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final m = _messages[index] as Map<String, dynamic>;
                final kind = m['kind'] as String? ?? 'text';
                final viewOnce = m['view_once'] == true;
                final ttl = m['ttl_seconds'];
                return ListTile(
                  title: Text(m['body'] as String? ?? '[$kind]'),
                  subtitle: Text(
                    [
                      if (viewOnce) 'View Once',
                      if (ttl != null) 'TTL: ${ttl}s',
                    ].join(' • '),
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(
              children: [
                IconButton(
                  icon: Icon(_viewOnce ? Icons.looks_one : Icons.looks_one_outlined),
                  tooltip: 'Toggle View Once',
                  onPressed: () => setState(() => _viewOnce = !_viewOnce),
                ),
                PopupMenuButton<int?>(
                  icon: const Icon(Icons.timer_outlined),
                  onSelected: (v) => setState(() => _ttlSeconds = v),
                  itemBuilder: (_) => const [
                    PopupMenuItem(value: null, child: Text('No expiry')),
                    PopupMenuItem(value: 10, child: Text('10s')),
                    PopupMenuItem(value: 60, child: Text('1m')),
                    PopupMenuItem(value: 3600, child: Text('1h')),
                  ],
                ),
                Expanded(
                  child: TextField(
                    controller: _msgCtrl,
                    decoration: const InputDecoration(hintText: 'Message...'),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.send),
                  onPressed: _sendText,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
