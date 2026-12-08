import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:material_ui/material_ui.dart';
import 'package:sentry_flutter/sentry_flutter.dart';
import 'package:utility_audit_pro/app.dart';

Future<void> main() async {
  usePathUrlStrategy();
  const dsn = String.fromEnvironment('SENTRY_DSN');
  const release = String.fromEnvironment('SENTRY_RELEASE');

  if (dsn.isEmpty) {
    runApp(const UtilityAuditApp());
    return;
  }

  await SentryFlutter.init(
    (options) {
      options.dsn = dsn;
      if (release.isNotEmpty) {
        options.release = release;
      }
      options.sendDefaultPii = false;
    },
    appRunner: () => runApp(const UtilityAuditApp()),
  );
}
