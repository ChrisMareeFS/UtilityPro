import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:utility_audit_pro/router/app_router.dart';
import 'package:utility_audit_pro/state/app_state.dart';
import 'package:utility_audit_pro/theme/app_theme.dart';

class UtilityAuditApp extends StatefulWidget {
  const UtilityAuditApp({super.key});

  @override
  State<UtilityAuditApp> createState() => _UtilityAuditAppState();
}

class _UtilityAuditAppState extends State<UtilityAuditApp> {
  late final _router = createRouter();

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => AppState(),
      child: MaterialApp.router(
        title: 'Utility Audit Pro',
        theme: buildAppTheme(),
        routerConfig: _router,
        debugShowCheckedModeBanner: false,
      ),
    );
  }
}
