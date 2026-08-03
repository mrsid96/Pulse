import type { MuscleGroup, Exercise } from '@/types'

/**
 * YouTube IDs verified via oembed (embeddable + available).
 * Only add IDs that return HTTP 200 from youtube.com/oembed.
 */
export const VERIFIED_VIDEOS = {
  pushUp: 'IODxDxX7oi4',
  benchPress: 'rT7DgCr-3pg',
  dumbbellPress: 'VmB1G1K7v94',
  inclineDumbbellPress: '8iPEnn-ltC8',
  cableFly: 'Iwe6AmxVf7o',
  dip: '6kALZikXxLc',
  pullUp: 'eGo4IYlbE5g',
  chinUp: 'brhRXlOhsAM',
  invertedRow: '9fItzuh9Iok',
  bentOverRow: 'roCP6wCXPqo',
  dumbbellRow: 'pYcpY20QaE8',
  latPulldown: 'CAwf7n6Luuc',
  deadlift: 'op9kVnSso6Q',
  squat: 'aclHkVaku9U',
  frontSquat: 'uYumuL_G_V0',
  splitSquat: '2C-uNgKwPLE',
  lunge: 'QOVaHwm-Q6U',
  walkingLunge: 'L8fvypPrzzs',
  hipThrust: 'SEdqd1n0cvg',
  gluteBridge: 'wPM8icPu6H8',
  calfRaise: 'gwLzBJYoWlI',
  legExtension: 'YyvSfVjQeL0',
  shoulderPress: 'qEwKCR5JCog',
  lateralRaise: '3VcKaXpzqRo',
  bicepCurl: 'ykJmrZ5v0Oo',
  barbellCurl: 'kwG2ipFRgfo',
  plank: 'pSHjTRCQxIw',
  sidePlank: 'K2VljzCC16g',
  crunch: 'Xyd_fa5zoEU',
  bicycleCrunch: '9FGilxCbdz8',
  legRaise: 'JB2oyawG9KI',
  mountainClimber: 'nmwgirgXLYM',
  burpee: 'TU8QYVW0gDU',
  jumpRope: 'u3zgHI8QnqE',
  cardio: 'ml6cT4AZdqI',
  stretch: 'ASdvN_XEl_c',
  yogaFlow: 'gRVjAtPip0Y',
  fullBody: '0G2_XV7slIg',
  kettlebell: '4Y2ZdHCOXok',
  turkishGetUp: '0bWRPC49-KI',
  farmerCarry: 'Fkzk_RqlYig',
  facePull: '2-LAMcpzODU',
  hiit: '1fbU_MkV7NE',
  pushUpAlt: '_l3ySVKYVJ8',
  cardioAlt: 'YaXPRqUwItQ',
} as const

const V = VERIFIED_VIDEOS

const EXACT_VIDEOS: Record<string, string> = {
  'push-up': V.pushUp,
  'incline-push-up': V.pushUpAlt,
  'decline-push-up': V.pushUp,
  'wide-push-up': V.pushUp,
  'diamond-push-up': V.pushUp,
  'bench-press': V.benchPress,
  'incline-bench-press': V.inclineDumbbellPress,
  'decline-bench-press': V.benchPress,
  'dumbbell-press': V.dumbbellPress,
  'incline-dumbbell-press': V.inclineDumbbellPress,
  'dumbbell-fly': V.cableFly,
  'cable-fly': V.cableFly,
  'chest-dip': V.dip,
  'pull-up': V.pullUp,
  'chin-up': V.chinUp,
  'inverted-row': V.invertedRow,
  'bent-over-row': V.bentOverRow,
  'dumbbell-row': V.dumbbellRow,
  'barbell-row': V.bentOverRow,
  'lat-pulldown': V.latPulldown,
  'deadlift': V.deadlift,
  'romanian-deadlift': V.deadlift,
  'face-pull': V.facePull,
  'bodyweight-squat': V.squat,
  'goblet-squat': V.squat,
  'barbell-squat': V.squat,
  'front-squat': V.frontSquat,
  'bulgarian-split-squat': V.splitSquat,
  'lunge': V.lunge,
  'walking-lunge': V.walkingLunge,
  'leg-press': V.squat,
  'hip-thrust': V.hipThrust,
  'glute-bridge': V.gluteBridge,
  'calf-raise': V.calfRaise,
  'overhead-press': V.shoulderPress,
  'dumbbell-shoulder-press': V.shoulderPress,
  'lateral-raise': V.lateralRaise,
  'bicep-curl': V.bicepCurl,
  'hammer-curl': V.bicepCurl,
  'barbell-curl': V.barbellCurl,
  'tricep-dip': V.dip,
  'tricep-pushdown': V.dip,
  'skull-crusher': V.dip,
  'plank': V.plank,
  'side-plank': V.sidePlank,
  'crunch': V.crunch,
  'bicycle-crunch': V.bicycleCrunch,
  'russian-twist': V.bicycleCrunch,
  'leg-raise': V.legRaise,
  'mountain-climber': V.mountainClimber,
  'burpee': V.burpee,
  'burpees': V.burpee,
  'jumping-jacks': V.cardio,
  'jump-rope': V.jumpRope,
  'kettlebell-swing': V.kettlebell,
  'cat-cow-stretch': V.stretch,
  'child-pose': V.yogaFlow,
  'downward-dog': V.yogaFlow,
  'hamstring-stretch': V.stretch,
  'hip-flexor-stretch': V.stretch,
}

const PATTERN_VIDEOS: { pattern: RegExp; videoId: string }[] = [
  { pattern: /incline.*bench|incline.*dumbbell.*press/, videoId: V.inclineDumbbellPress },
  { pattern: /decline.*bench/, videoId: V.benchPress },
  { pattern: /close.?grip.*bench/, videoId: V.benchPress },
  { pattern: /bench.?press|floor.?press|svend press|plate press/, videoId: V.benchPress },
  { pattern: /push.?up|pike push/, videoId: V.pushUp },
  { pattern: /fly|crossover|pec deck|pullover/, videoId: V.cableFly },
  { pattern: /dip/, videoId: V.dip },
  { pattern: /pull.?up|chin.?up|scapular pull|negative pull/, videoId: V.pullUp },
  { pattern: /lat pulldown|pulldown/, videoId: V.latPulldown },
  { pattern: /romanian|rdl|good morning|rack pull|snatch grip|sumo deadlift/, videoId: V.deadlift },
  { pattern: /deadlift/, videoId: V.deadlift },
  { pattern: /row|meadows|pendlay|yates|helms|seal row|renegade/, videoId: V.bentOverRow },
  { pattern: /face pull|band pull/, videoId: V.facePull },
  { pattern: /bulgarian|split squat|pistol|cossack/, videoId: V.splitSquat },
  { pattern: /front squat|zercher/, videoId: V.frontSquat },
  { pattern: /goblet squat|hack squat|smith.*squat|landmine squat/, videoId: V.squat },
  { pattern: /squat|wall sit/, videoId: V.squat },
  { pattern: /lunge|step.?up|curtsy/, videoId: V.lunge },
  { pattern: /leg press/, videoId: V.squat },
  { pattern: /leg extension/, videoId: V.legExtension },
  { pattern: /leg curl|hamstring|nordic|sissy/, videoId: V.legRaise },
  { pattern: /hip thrust|glute bridge|frog pump/, videoId: V.hipThrust },
  { pattern: /calf/, videoId: V.calfRaise },
  { pattern: /box jump|jump squat|tuck jump|plyometric/, videoId: V.burpee },
  { pattern: /overhead press|shoulder press|arnold|push press|bradford|cuban|z press|viking|bottoms up/, videoId: V.shoulderPress },
  { pattern: /lateral raise|front raise|y raise|w raise|lu raise/, videoId: V.lateralRaise },
  { pattern: /rear delt|reverse fly|reverse pec|scarecrow/, videoId: V.facePull },
  { pattern: /shrug/, videoId: V.shoulderPress },
  { pattern: /upright row/, videoId: V.bentOverRow },
  { pattern: /preacher curl|spider curl|concentration curl|zottman|drag curl|21s/, videoId: V.barbellCurl },
  { pattern: /curl/, videoId: V.bicepCurl },
  { pattern: /tricep|skull crusher|kickback|pushdown|jm press|french press/, videoId: V.dip },
  { pattern: /wrist curl|farmer|carry|pinch|suitcase/, videoId: V.farmerCarry },
  { pattern: /plank|hollow|dead bug|bird dog|bear crawl/, videoId: V.plank },
  { pattern: /crunch|sit.?up|v.?up|toe touch|flutter|jackknife|tuck crunch/, videoId: V.crunch },
  { pattern: /russian twist|wood chop|pallof|oblique/, videoId: V.bicycleCrunch },
  { pattern: /leg raise|ab wheel|dragon flag|l.?sit|hanging/, videoId: V.legRaise },
  { pattern: /mountain climber/, videoId: V.mountainClimber },
  { pattern: /turkish get.?up/, videoId: V.turkishGetUp },
  { pattern: /burpee|thruster|man maker|devil press/, videoId: V.burpee },
  { pattern: /kettlebell|wall ball/, videoId: V.kettlebell },
  { pattern: /jumping jack|high knee|butt kick|star jump|seal jack|cross jack/, videoId: V.cardio },
  { pattern: /jump rope/, videoId: V.jumpRope },
  { pattern: /sprint|run|skip|shuffle|carioca|agility|stair|elliptical|cycle|swim|rowing|battle rope/, videoId: V.cardio },
  { pattern: /bear crawl|inchworm|sled|complex|circuit|wod|emom|amrap|tabata|hiit/, videoId: V.hiit },
  { pattern: /foam roll/, videoId: V.stretch },
  { pattern: /stretch|pose|flexor|hamstring|quad stretch|calf stretch|twist|cobra|pigeon|lizard|fold|bend|rotation|chin tuck|wall slide|thread the needle|happy baby/, videoId: V.stretch },
]

const MUSCLE_DEFAULT_VIDEOS: Record<MuscleGroup, string> = {
  chest: V.pushUp,
  back: V.pullUp,
  legs: V.squat,
  shoulders: V.shoulderPress,
  arms: V.bicepCurl,
  core: V.plank,
  cardio: V.cardio,
  full_body: V.fullBody,
  stretching: V.stretch,
}

export function getExerciseVideoId(id: string, name: string, muscle: MuscleGroup): string {
  if (EXACT_VIDEOS[id]) return EXACT_VIDEOS[id]

  const lower = name.toLowerCase()
  for (const { pattern, videoId } of PATTERN_VIDEOS) {
    if (pattern.test(lower)) return videoId
  }

  return MUSCLE_DEFAULT_VIDEOS[muscle]
}

export function resolveExerciseVideo(exercise: Exercise): string {
  return getExerciseVideoId(exercise.id, exercise.name, exercise.primaryMuscle)
}

export function getYouTubeEmbedUrl(videoId: string, autoplay = false): string {
  const params = new URLSearchParams({
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
    fs: '1',
    enablejsapi: '1',
    origin: typeof window !== 'undefined' ? window.location.origin : 'https://localhost',
  })
  if (autoplay) params.set('autoplay', '1')
  return `https://www.youtube.com/embed/${videoId}?${params}`
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`
}

export function getYouTubeSearchUrl(exerciseName: string): string {
  const query = encodeURIComponent(`${exerciseName} exercise form tutorial`)
  return `https://www.youtube.com/results?search_query=${query}`
}

export function getYouTubeThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
}
