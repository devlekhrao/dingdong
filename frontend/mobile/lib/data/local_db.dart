import 'dart:io';
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';

class CachedMessage {
  final String id;
  final String conversationId;
  final String senderId;
  final String kind;
  final String? body;
  final String? mediaKey;
  final int? ttlSeconds;
  final bool viewOnce;
  final DateTime createdAt;

  CachedMessage({
    required this.id,
    required this.conversationId,
    required this.senderId,
    required this.kind,
    this.body,
    this.mediaKey,
    this.ttlSeconds,
    this.viewOnce = false,
    required this.createdAt,
  });
}

/// Lightweight local SQLite/Drift database handle for instant thread loading.
/// Expand with @DriftDatabase tables + build_runner codegen when running Flutter.
class LocalDb {
  QueryExecutor openExecutor() {
    return LazyDatabase(() async {
      final dir = await getApplicationDocumentsDirectory();
      final file = File(p.join(dir.path, 'dingdong_cache.sqlite'));
      return NativeDatabase.createInBackground(file);
    });
  }
}
