import type { CameraDeviceOption } from '../hooks/useCameraStream';
import type {
  CameraStatus,
  CaptureMode,
  CaptureSide,
  FaceArFilterId,
  MotionClipDuration,
  TimerSeconds,
} from './booth';

export interface InlineCameraProps {
  isOpen: boolean;
  viewMode: 'hybrid' | 'slot';
  onToggleViewMode: () => void;
  onClose: () => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  cameraError: string | null;
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  onStartCamera: (deviceId?: string) => void;
  onReattachStream: () => void;
  mirror: boolean;
  onToggleMirror: () => void;
  cameraZoom: number;
  hasHardwareWide: boolean;
  onChangeCameraZoom: (val: number) => void;
  cameraBrightness: number;
  onChangeCameraBrightness: (val: number) => void;
  showCompositionGrid: boolean;
  onToggleCompositionGrid: () => void;
  captureSide: CaptureSide;
  onChangeCaptureSide: (side: CaptureSide) => void;
  showSplitLine: boolean;
  onToggleSplitLine: () => void;
  ghostOverlay: boolean;
  onToggleGhostOverlay: () => void;
  ghostOpacity: number;
  onChangeGhostOpacity: (val: number) => void;
  ghostFlip: boolean;
  onToggleGhostFlip: () => void;
  showIdeaCard: boolean;
  customRefImageUrl: string | null;
  onCycleCutPose: (cutIndex: number, delta: 1 | -1) => void;
  onToggleIdeaCard: () => void;
  onClearPoseRefImage: () => void;
  timerSeconds: TimerSeconds;
  onChangeTimer: (seconds: TimerSeconds) => void;
  captureMode: CaptureMode;
  onChangeCaptureMode: (mode: CaptureMode) => void;
  faceArFilter: FaceArFilterId;
  onChangeFaceArFilter: (filter: FaceArFilterId) => void;
  motionDuration?: MotionClipDuration;
  onChangeMotionDuration?: (sec: MotionClipDuration) => void;
  isRecordingMotion?: boolean;
  activeCountdown: number | null;
  focusSlot: number;
  isSlotTargeted: boolean;
  onSelectSlot: (slotIndex: number) => void;
  flashActive: boolean;
  onStartCapture: () => void;
  onCancelCapture: () => void;
}
