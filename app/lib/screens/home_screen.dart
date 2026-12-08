import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:utility_audit_pro/state/app_state.dart';
import 'package:utility_audit_pro/widgets/app_scaffold.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final assistantName = context.watch<AppState>().assistantName;
    return AppScaffold(
      title: 'Utility Audit Pro',
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text('Check a municipal bill before you pay it.', style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 16),
          const Text(
            'Upload a statement from one of the eight metros. The app reads every charge, checks it against the current tariffs and bylaws, explains what is wrong, and drafts the dispute.',
          ),
          const SizedBox(height: 16),
          Text(
            '$assistantName works only for you, the ratepayer. It is built on the latest official tariffs and bylaws. It is not part of any municipality.',
          ),
          const SizedBox(height: 24),
          FilledButton(
            onPressed: () => context.go('/sample-report'),
            child: const Text('See a sample report'),
          ),
          const SizedBox(height: 12),
          OutlinedButton(
            onPressed: () => context.go('/pricing'),
            style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(48)),
            child: const Text('Pricing'),
          ),
          const SizedBox(height: 12),
          OutlinedButton(
            onPressed: () => context.go('/sign-in'),
            style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(48)),
            child: const Text('Sign in'),
          ),
        ],
      ),
    );
  }
}
