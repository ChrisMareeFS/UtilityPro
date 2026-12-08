import 'package:flutter/foundation.dart';
import 'package:utility_audit_pro/config/app_config.dart';

class AppState extends ChangeNotifier {
  String get assistantName => kAssistantName;

  bool get showPurchaseButton {
    if (kEnableMobilePurchase) {
      return true;
    }
    return kIsWeb;
  }
}
