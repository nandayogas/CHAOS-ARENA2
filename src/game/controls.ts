// Status kontrol dan posisi pemain. Dibagi antara overlay kontrol, pemain, dan kamera.
// Ini state mutable (bukan React state) supaya bisa dibaca setiap frame tanpa re-render.
export const controls = {
  forward: 0, // -1..1, positif = maju
  strafe: 0, // -1..1, positif = ke kanan
  sprintKey: false, // Shift di keyboard
  sprintBtn: false, // tombol LARI di layar
  jumpQueued: false, // diset saat lompat ditekan, dikonsumsi pemain
  shootHeld: false, // true saat tombol TEMBAK atau F ditahan
  yaw: 0, // arah kamera di bidang XZ
  pitch: 0.22, // sudut kamera naik-turun (radian)
};

// Posisi pemain dalam unit dunia, diperbarui setiap frame oleh Player.
export const playerPos = { x: 0, y: 0, z: 0 };

export function resetControls(): void {
  controls.forward = 0;
  controls.strafe = 0;
  controls.sprintKey = false;
  controls.sprintBtn = false;
  controls.jumpQueued = false;
  controls.shootHeld = false;
}
