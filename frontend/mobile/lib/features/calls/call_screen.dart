import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:livekit_client/livekit_client.dart';
import '../../main.dart';

class CallScreen extends ConsumerStatefulWidget {
  final String conversationId;

  const CallScreen({super.key, required this.conversationId});

  @override
  ConsumerState<CallScreen> createState() => _CallScreenState();
}

class _CallScreenState extends ConsumerState<CallScreen> {
  Room? _room;
  bool _micEnabled = true;
  bool _camEnabled = true;
  String _status = 'Connecting...';

  @override
  void initState() {
    super.initState();
    _connect();
  }

  Future<void> _connect() async {
    try {
      final res = await ref.read(apiClientProvider).post(
        '/calls/token',
        {'conversationId': widget.conversationId},
      );
      final url = res['url'] as String;
      final token = res['token'] as String;

      final room = Room();
      await room.connect(url, token);
      await room.localParticipant?.setMicrophoneEnabled(true);
      await room.localParticipant?.setCameraEnabled(true);

      if (!mounted) return;
      setState(() {
        _room = room;
        _status = 'Connected (${room.name ?? ''})';
      });
    } catch (e) {
      if (!mounted) return;
      setState(() => _status = 'Call error: $e');
    }
  }

  @override
  void dispose() {
    _room?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Call')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(_status),
            const SizedBox(height: 24),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                IconButton.filled(
                  icon: Icon(_micEnabled ? Icons.mic : Icons.mic_off),
                  onPressed: () async {
                    final next = !_micEnabled;
                    await _room?.localParticipant?.setMicrophoneEnabled(next);
                    setState(() => _micEnabled = next);
                  },
                ),
                const SizedBox(width: 16),
                IconButton.filled(
                  icon: Icon(_camEnabled ? Icons.videocam : Icons.videocam_off),
                  onPressed: () async {
                    final next = !_camEnabled;
                    await _room?.localParticipant?.setCameraEnabled(next);
                    setState(() => _camEnabled = next);
                  },
                ),
                const SizedBox(width: 16),
                IconButton.filled(
                  style: IconButton.styleFrom(backgroundColor: Colors.red),
                  icon: const Icon(Icons.call_end),
                  onPressed: () => Navigator.of(context).pop(),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
