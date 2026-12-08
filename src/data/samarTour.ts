export type SceneId = 'exterior' | 'living' | 'kitchen' | 'master-suite' | 'balcony';

export interface RoomAction {
  label: string;
  targetSceneId: SceneId;
  videoSrc?: string;
  direction: 'next' | 'prev';
}

export interface SceneData {
  id: SceneId;
  name: string;
  imageSrc: string;
  nextAction?: RoomAction;
  prevAction?: RoomAction;
}

export const SCENES: Record<SceneId, SceneData> = {
  exterior: {
    id: 'exterior',
    name: 'Exterior',
    imageSrc: '/media/images/exterior.png',
    nextAction: {
      label: 'Explore Floor',
      targetSceneId: 'living',
      videoSrc: '/media/videos/exterior-to-living.mp4',
      direction: 'next',
    },
  },
  living: {
    id: 'living',
    name: 'Living Room',
    imageSrc: '/media/images/living.png',
    prevAction: {
      label: 'Back to Exterior',
      targetSceneId: 'exterior',
      direction: 'prev',
    },
    nextAction: {
      label: 'Move to Kitchen',
      targetSceneId: 'kitchen',
      videoSrc: '/media/videos/living-to-kitchen.mp4',
      direction: 'next',
    },
  },
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    imageSrc: '/media/images/kitchen.png',
    prevAction: {
      label: 'Back to Living Room',
      targetSceneId: 'living',
      direction: 'prev',
    },
    nextAction: {
      label: 'Move to Master Suite',
      targetSceneId: 'master-suite',
      videoSrc: '/media/videos/kitchen-to-master.mp4',
      direction: 'next',
    },
  },
  'master-suite': {
    id: 'master-suite',
    name: 'Master Suite',
    imageSrc: '/media/images/master-suite.png',
    prevAction: {
      label: 'Back to Kitchen',
      targetSceneId: 'kitchen',
      direction: 'prev',
    },
    nextAction: {
      label: 'Step to Terrace',
      targetSceneId: 'balcony',
      videoSrc: '/media/videos/master-to-balcony.mp4',
      direction: 'next',
    },
  },
  balcony: {
    id: 'balcony',
    name: 'Sky Terrace',
    imageSrc: '/media/images/balcony.png',
    prevAction: {
      label: 'Back to Master Suite',
      targetSceneId: 'master-suite',
      direction: 'prev',
    },
    nextAction: {
      label: 'Back to Exterior',
      targetSceneId: 'exterior',
      direction: 'next',
    },
  },
};

export const SCENE_ORDER: SceneId[] = [
  'exterior',
  'living',
  'kitchen',
  'master-suite',
  'balcony',
];

export const ALL_PRELOAD_VIDEOS = [
  '/media/videos/exterior-to-living.mp4',
  '/media/videos/living-to-kitchen.mp4',
  '/media/videos/kitchen-to-master.mp4',
  '/media/videos/master-to-balcony.mp4',
];

export const ALL_PRELOAD_IMAGES = [
  '/media/images/exterior.png',
  '/media/images/living.png',
  '/media/images/kitchen.png',
  '/media/images/master-suite.png',
  '/media/images/balcony.png',
];

export function getFloorDetails(floor: number) {
  const isPenthouse = floor >= 18;
  return {
    unitType: isPenthouse ? 'Sky Penthouse' : 'Waterfront Residence',
    sqft: isPenthouse ? '6,500 sq ft' : '4,850 sq ft',
    beds: isPenthouse ? '4 Bed' : '3 Bed',
    price: isPenthouse ? '$4.8M' : '$3.2M',
  };
}
