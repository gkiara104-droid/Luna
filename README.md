# 🌙 Luna: app para dormir a tu hora

App Android (Expo / React Native) para **regular la hora a la que te duermes**, con estética morada y estrellada. Lee el sueño de tu **Xiaomi / Mi Smart Band** a través de **Health Connect**.

```
Mi Band → Zepp Life → Health Connect → Luna
```

## Qué hace

- **Inicio:** hora, próxima alarma, tu planeta (florece con tu racha) y botón *Empezar sueño*.
- **Horario objetivo:** hora de dormir y de despertar, aviso para desconectar (15-90 min antes) y aviso a la hora de acostarte.
- **Ajuste gradual:** mueve tu hora de dormir 15 min cada 3 días hasta la nueva.
- **Calculadora de ciclos de 90 min** para despertar al final de un ciclo.
- **Despertador** con días de la semana, melodía y subida gradual de volumen.
- **Modo sueño:** sonidos en bucle, temporizador de apagado con fundido y pantalla siempre encendida.
- **9 sonidos** (lluvia, tormenta, nieve, hojas, gotas, viento, mar, cascada, río) que puedes mezclar y guardar como favoritos.
- **Registros:** puntuación (0-10), gráfica de fases, calendario de 28 días, informe semanal, rachas y exportar CSV.
- **Hábitos:** factores del día (café, ejercicio, pantallas…) y cuánto afectan a tu puntuación; rutina nocturna.
- **Respiración 4-7-8** guiada.
- **Importa tu sueño de la Mi Band** desde Health Connect, o añade noches a mano.

Todo se guarda **solo en tu móvil**. No hay servidor ni cuentas.

## Instalar el APK

1. Ve a **Releases** de este repositorio y descarga `luna-sueno.apk`.
2. Ábrelo en el móvil y acepta "instalar apps de orígenes desconocidos".
3. Abre Luna y concede el permiso de notificaciones.

## Conectar tu Mi Band

1. Abre **Zepp Life** y comprueba que la pulsera sincroniza.
2. En Zepp Life activa la sincronización con **Health Connect** y permite escribir **sueño**. (La ruta exacta del menú cambia según la versión de la app).
3. Android 14 o superior: Health Connect ya viene en el sistema. Android 13 o inferior: instala "Health Connect" desde Google Play.
4. En Luna: **Registros → Importar de Mi Band** y concede permiso de lectura de sueño.

Si Zepp Life no escribe el sueño en Health Connect en tu versión, puedes añadir las noches a mano o exportar/importar con otra app.

## Limitaciones conocidas

- **La alarma es una notificación de alta prioridad**, no una alarma del sistema. Si dejas Luna abierta en *Modo sueño*, suena la melodía con subida gradual; si no, solo suena el tono de notificación. **Deja una alarma del reloj del móvil como respaldo** hasta que compruebes que te funciona.
- Xiaomi / MIUI y otras capas limitan las apps en segundo plano: pon Luna en "Sin restricciones" de batería y activa "Inicio automático" para que lleguen los avisos.
- Android permite alarmas exactas solo si concedes ese permiso a la app (Ajustes del sistema → Apps → Luna).
- Luna no es un dispositivo médico. Si duermes mal de forma persistente, consulta con un profesional.

## Desarrollo

Requisitos: Node 20+ y, para compilar en local, JDK 17 y Android SDK.

```bash
npm install
npm run typecheck
npx expo prebuild --platform android
npm run android        # compila e instala en un móvil/emulador conectado
```

Health Connect no funciona en Expo Go: hace falta compilar la app (build de desarrollo o APK).

### Generar el APK con GitHub

1. Sube este repositorio a GitHub.
2. Crea una etiqueta y súbela:
   ```bash
   git tag v1.0.0 && git push origin v1.0.0
   ```
3. El workflow `.github/workflows/build-apk.yml` compila y publica `luna-sueno.apk` en **Releases**. También puedes lanzarlo a mano desde la pestaña *Actions*.

El APK sale firmado con la clave de depuración de Expo: sirve para instalarlo tú o compartirlo, pero no para Google Play. Para publicar en la tienda hay que crear tu propia clave de firma.

### Sonidos

Los sonidos son **sintéticos y libres de derechos**: los genera `tools/generate_sounds.py` (necesita `numpy`). Puedes cambiarlos por tus propios `.wav` en `assets/sounds/` con el mismo nombre.

## Estructura

```
app/          pantallas (expo-router)
components/   UI, planeta, estrellas, gráfica de fases
services/     horario, almacenamiento, notificaciones, audio, Health Connect
assets/       iconos y sonidos
tools/        generador de sonidos
```
