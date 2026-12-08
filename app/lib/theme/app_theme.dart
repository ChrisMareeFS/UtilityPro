import 'package:material_ui/material_ui.dart';

class AppColors {
  static const navy = Color(0xFF0B1F3A);
  static const green = Color(0xFF1F7A4D);
  static const gold = Color(0xFFC4A35A);
  static const paper = Color(0xFFF6F3EC);
  static const ink = Color(0xFF1C1915);
}

ThemeData buildAppTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: AppColors.navy,
  ).copyWith(
    primary: AppColors.navy,
    onPrimary: Colors.white,
    secondary: AppColors.green,
    onSecondary: Colors.white,
    tertiary: AppColors.gold,
    surface: AppColors.paper,
  );

  const body = TextStyle(fontSize: 18, height: 1.45, color: AppColors.ink);
  return ThemeData(
    colorScheme: scheme,
    scaffoldBackgroundColor: AppColors.paper,
    textTheme: const TextTheme(
      headlineMedium: TextStyle(fontSize: 28, height: 1.3, fontWeight: FontWeight.w700, color: AppColors.ink),
      titleLarge: TextStyle(fontSize: 22, height: 1.35, fontWeight: FontWeight.w700, color: AppColors.ink),
      bodyLarge: body,
      bodyMedium: TextStyle(fontSize: 16, height: 1.45, color: AppColors.ink),
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: AppColors.navy,
      foregroundColor: Colors.white,
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size.fromHeight(48),
        backgroundColor: AppColors.green,
        foregroundColor: Colors.white,
        textStyle: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
      ),
    ),
    navigationBarTheme: const NavigationBarThemeData(
      backgroundColor: Colors.white,
      indicatorColor: Color(0xFFD9E8DF),
      height: 72,
    ),
  );
}
