import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:utility_audit_pro/config/app_config.dart';
import 'package:utility_audit_pro/format.dart';
import 'package:utility_audit_pro/state/app_state.dart';
import 'package:utility_audit_pro/widgets/app_scaffold.dart';

class PricingScreen extends StatelessWidget {
  const PricingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final showPurchase = context.watch<AppState>().showPurchaseButton;
    return AppScaffold(
      title: 'Pricing',
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text('${formatRand(kSubscriptionPriceZar)} a year', style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 16),
          const Text(
            'One subscription covers your municipal accounts in any of the eight metros. Signing in does not start the subscription. It starts only after a verified payment.',
          ),
          const SizedBox(height: 24),
          if (showPurchase)
            const FilledButton(
              onPressed: null,
              child: Text('Subscribe'),
            )
          else
            const Text(
              'Buying a subscription inside the iPhone or Android app is still being decided. The website will take payment once that is open.',
            ),
          if (showPurchase) ...[
            const SizedBox(height: 12),
            const Text('Card payment is not open in this build yet.'),
          ],
        ],
      ),
    );
  }
}
