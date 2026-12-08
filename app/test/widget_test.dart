import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:utility_audit_pro/app.dart';

void main() {
  testWidgets('Home explains who the assistant works for', (tester) async {
    await tester.pumpWidget(const UtilityAuditApp());

    expect(find.textContaining('the ratepayer'), findsOneWidget);
    expect(find.textContaining('not part of any municipality'), findsOneWidget);
  });

  testWidgets('Pricing shows the annual amount and no live payment', (tester) async {
    await tester.pumpWidget(const UtilityAuditApp());
    await tester.tap(find.widgetWithText(OutlinedButton, 'Pricing'));
    await tester.pumpAndSettle();

    expect(find.text('R99.00 a year'), findsOneWidget);
    expect(find.textContaining('still being decided'), findsOneWidget);
  });
}
