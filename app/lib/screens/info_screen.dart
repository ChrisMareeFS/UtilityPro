import 'package:material_ui/material_ui.dart';
import 'package:utility_audit_pro/config/app_config.dart';
import 'package:utility_audit_pro/widgets/app_scaffold.dart';

class InfoScreen extends StatelessWidget {
  const InfoScreen({required this.title, required this.body, super.key});

  const InfoScreen.sampleReport({super.key})
      : title = 'Sample report',
        body = 'A worked example for a Cape Town account, including a sample dispute email, will be shown here. It is not available in this build yet.';

  const InfoScreen.tips({super.key})
      : title = 'Savings tips',
        body = 'Guides for LED lighting, geyser management and window sealing will be shown here. They are not available in this build yet.';

  const InfoScreen.signIn({super.key})
      : title = 'Sign in',
        body = 'Sign-in will use a link sent to your email address. It is not available in this build yet, because Firebase is not connected.';

  const InfoScreen.privacy({super.key})
      : title = 'Privacy',
        body = 'The privacy policy is not published yet. Statements and photos will be stored privately, and nothing is sent to an AI provider until you upload a bill.';

  const InfoScreen.terms({super.key})
      : title = 'Terms',
        body = 'The terms of use are not published yet.';

  const InfoScreen.account({super.key})
      : title = 'Account',
        body = 'Export, deletion and notification settings are not available in this build yet.';

  const InfoScreen.admin({super.key})
      : title = 'Admin',
        body = 'The admin back office is not available in this build yet. Access will require an admin claim on the signed-in account.';

  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    return AppScaffold(
      title: title,
      body: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text(title, style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 16),
          Text(body),
          if (title == 'Sign in') ...[
            const SizedBox(height: 16),
            Text('The assistant in the full app is called $kAssistantName.'),
          ],
        ],
      ),
    );
  }
}
