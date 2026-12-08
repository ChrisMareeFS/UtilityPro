import 'package:go_router/go_router.dart';
import 'package:utility_audit_pro/screens/home_screen.dart';
import 'package:utility_audit_pro/screens/info_screen.dart';
import 'package:utility_audit_pro/screens/pricing_screen.dart';

GoRouter createRouter() {
  return GoRouter(
    routes: [
      GoRoute(path: '/', builder: (context, state) => const HomeScreen()),
      GoRoute(path: '/sample-report', builder: (context, state) => const InfoScreen.sampleReport()),
      GoRoute(path: '/tips', builder: (context, state) => const InfoScreen.tips()),
      GoRoute(path: '/pricing', builder: (context, state) => const PricingScreen()),
      GoRoute(path: '/sign-in', builder: (context, state) => const InfoScreen.signIn()),
      GoRoute(path: '/privacy', builder: (context, state) => const InfoScreen.privacy()),
      GoRoute(path: '/terms', builder: (context, state) => const InfoScreen.terms()),
      GoRoute(path: '/account', builder: (context, state) => const InfoScreen.account()),
      GoRoute(path: '/admin', builder: (context, state) => const InfoScreen.admin()),
    ],
  );
}
