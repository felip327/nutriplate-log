import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';

// Regra do card #06: lembrete de hidratação 30 min após registrar a refeição.
// Para demonstrar na apresentação, troque temporariamente para 1.
export const MINUTOS_LEMBRETE = 30;

/** Abre a câmera (ou galeria) e devolve o preview + o arquivo para upload */
export async function capturarFotoNativa() {
  const imagem = await Camera.getPhoto({
    quality: 80,
    width: 1280,
    allowEditing: false,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Prompt,
    promptLabelHeader: 'Foto do prato',
    promptLabelPhoto: 'Escolher da galeria',
    promptLabelPicture: 'Tirar foto',
    promptLabelCancel: 'Cancelar',
  });

  if (!imagem.dataUrl) throw new Error('Nenhuma imagem foi capturada.');

  const blob = await (await fetch(imagem.dataUrl)).blob();
  return { dataUrl: imagem.dataUrl, blob, format: imagem.format || 'jpeg' };
}

/** Lê latitude e longitude do GPS */
export async function obterCoordenadasGPS() {
  // No navegador a permissão é pedida pelo próprio getCurrentPosition
  // (requestPermissions não existe na versão web do plugin)
  if (Capacitor.isNativePlatform()) {
    const perm = await Geolocation.checkPermissions();
    if (perm.location !== 'granted') await Geolocation.requestPermissions();
  }

  const posicao = await Geolocation.getCurrentPosition({
    enableHighAccuracy: true,
    timeout: 15000,
  });

  return {
    latitude: posicao.coords.latitude,
    longitude: posicao.coords.longitude,
    accuracy: Math.round(posicao.coords.accuracy),
  };
}

/** Agenda o lembrete de água. Retorna o horário agendado, ou null se não foi possível */
export async function agendarLembreteHidratacao(tipoRefeicao) {
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return null;

    const quando = new Date(Date.now() + MINUTOS_LEMBRETE * 60 * 1000);
    await LocalNotifications.schedule({
      notifications: [
        {
          id: Date.now() % 2147483647,
          title: 'Hora de se hidratar 💧',
          body: `Já se passaram ${MINUTOS_LEMBRETE} min desde: ${tipoRefeicao}. Beba um copo de água!`,
          schedule: { at: quando, allowWhileIdle: true },
          // Alarme aproximado: evita abrir a tela de "Alarmes e lembretes" do Android
          isExactNotification: false,
        },
      ],
    });
    return quando;
  } catch (erro) {
    console.warn('Notificação local indisponível:', erro);
    return null;
  }
}
