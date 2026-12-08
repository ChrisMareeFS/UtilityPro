import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

class AppDestination {
  const AppDestination(this.path, this.label, this.icon);
  final String path;
  final String label;
  final IconData icon;
}

const mainDestinations = [
  AppDestination('/', 'Home', Icons.home_outlined),
  AppDestination('/tips', 'Tips', Icons.lightbulb_outline),
  AppDestination('/pricing', 'Pricing', Icons.payments_outlined),
  AppDestination('/account', 'Account', Icons.person_outline),
];

class AppScaffold extends StatelessWidget {
  const AppScaffold({required this.title, required this.body, super.key});

  final String title;
  final Widget body;

  @override
  Widget build(BuildContext context) {
    final path = GoRouterState.of(context).uri.path;
    final selected = mainDestinations.indexWhere((item) => item.path == path);

    return Scaffold(
      appBar: AppBar(title: Text(title)),
      drawer: Drawer(
        child: ListView(
          children: [
            const DrawerHeader(
              child: Align(
                alignment: Alignment.bottomLeft,
                child: Text('Utility Audit Pro', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
              ),
            ),
            for (final item in mainDestinations)
              ListTile(
                leading: Icon(item.icon),
                title: Text(item.label),
                onTap: () {
                  Navigator.pop(context);
                  context.go(item.path);
                },
              ),
            ListTile(
              title: const Text('Sample report'),
              onTap: () {
                Navigator.pop(context);
                context.go('/sample-report');
              },
            ),
            ListTile(
              title: const Text('Sign in'),
              onTap: () {
                Navigator.pop(context);
                context.go('/sign-in');
              },
            ),
            ListTile(
              title: const Text('Privacy'),
              onTap: () {
                Navigator.pop(context);
                context.go('/privacy');
              },
            ),
            ListTile(
              title: const Text('Terms'),
              onTap: () {
                Navigator.pop(context);
                context.go('/terms');
              },
            ),
          ],
        ),
      ),
      body: body,
      bottomNavigationBar: selected == -1
          ? null
          : NavigationBar(
              selectedIndex: selected,
              destinations: [
                for (final item in mainDestinations)
                  NavigationDestination(icon: Icon(item.icon), label: item.label),
              ],
              onDestinationSelected: (index) => context.go(mainDestinations[index].path),
            ),
    );
  }
}
