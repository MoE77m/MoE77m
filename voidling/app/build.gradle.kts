plugins { id("com.android.application") }

android {
    namespace = "app.voidling"
    compileSdk = 36
    defaultConfig {
        applicationId = "app.voidling"
        minSdk = 26
        targetSdk = 36
        versionCode = 4
        versionName = "1.3"
    }
    // Fester Debug-Schlüssel, damit neue Test-APKs die alte Version aktualisieren können.
    // Nur zum Testen: für den Play Store einen eigenen, geheimen Schlüssel verwenden.
    signingConfigs.getByName("debug") {
        storeFile = file("debug.keystore"); storePassword = "android"; keyAlias = "androiddebugkey"; keyPassword = "android"
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
