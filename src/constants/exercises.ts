import type { Exercise, MuscleGroup, Equipment, Difficulty, ExerciseCategory } from '@/types'
import { getExerciseVideoId } from '@/constants/exerciseVideos'

const MUSCLE_EXERCISES: Record<MuscleGroup, { names: string[]; equipment: Equipment[][] }> = {
  chest: {
    names: [
      'Push-Up', 'Incline Push-Up', 'Decline Push-Up', 'Wide Push-Up', 'Diamond Push-Up',
      'Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Dumbbell Press', 'Incline Dumbbell Press',
      'Dumbbell Fly', 'Cable Fly', 'Chest Dip', 'Pec Deck', 'Landmine Press',
      'Floor Press', 'Svend Press', 'Resistance Band Chest Press', 'Pike Push-Up', 'Archer Push-Up',
      'Chest Squeeze Press', 'Single Arm Dumbbell Press', 'Machine Chest Press', 'Low Cable Crossover', 'High Cable Crossover',
      'Dumbbell Pullover', 'Plate Press', 'Isometric Chest Hold', 'Explosive Push-Up', 'Clap Push-Up',
      'Ring Push-Up', 'Weighted Push-Up', 'Paused Bench Press', 'Tempo Bench Press', 'Close Grip Bench Press',
      'Guillotine Press', 'Floor Fly', 'Standing Cable Press', 'Kneeling Landmine Press', 'Resistance Band Fly',
    ],
    equipment: [
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['barbell', 'bench', 'full_gym'], ['barbell', 'bench', 'full_gym'], ['barbell', 'bench', 'full_gym'], ['dumbbells', 'full_gym'], ['dumbbells', 'bench', 'full_gym'],
      ['dumbbells', 'full_gym'], ['full_gym'], ['none', 'full_gym'], ['full_gym'], ['barbell', 'full_gym'],
      ['barbell', 'full_gym'], ['dumbbells'], ['resistance_bands'], ['none'], ['none'],
      ['dumbbells'], ['dumbbells'], ['full_gym'], ['full_gym'], ['full_gym'],
      ['dumbbells', 'bench'], ['dumbbells'], ['none'], ['none'], ['none'],
      ['full_gym'], ['none'], ['barbell', 'bench'], ['barbell', 'bench'], ['barbell', 'bench'],
      ['barbell', 'bench'], ['dumbbells', 'bench'], ['full_gym'], ['barbell'], ['resistance_bands'],
    ],
  },
  back: {
    names: [
      'Pull-Up', 'Chin-Up', 'Inverted Row', 'Bent Over Row', 'Dumbbell Row',
      'Barbell Row', 'T-Bar Row', 'Cable Row', 'Lat Pulldown', 'Seated Row',
      'Face Pull', 'Reverse Fly', 'Superman', 'Deadlift', 'Romanian Deadlift',
      'Single Arm Row', 'Meadows Row', 'Pendlay Row', 'Chest Supported Row', 'Wide Grip Pulldown',
      'Close Grip Pulldown', 'Straight Arm Pulldown', 'Resistance Band Row', 'Renegade Row', 'Seal Row',
      'Good Morning', 'Back Extension', 'Rack Pull', 'Snatch Grip Deadlift', 'Sumo Deadlift',
      'Kroc Row', 'Machine Row', 'Landmine Row', 'Inverted Row Feet Elevated', 'Band Pull Apart',
      'Scapular Pull-Up', 'Negative Pull-Up', 'Australian Pull-Up', 'Yates Row', 'Helms Row',
    ],
    equipment: [
      ['pull_up_bar', 'full_gym'], ['pull_up_bar', 'full_gym'], ['none', 'full_gym'], ['dumbbells', 'barbell'], ['dumbbells'],
      ['barbell', 'full_gym'], ['barbell', 'full_gym'], ['full_gym'], ['full_gym'], ['full_gym'],
      ['full_gym', 'resistance_bands'], ['dumbbells', 'full_gym'], ['none'], ['barbell', 'full_gym'], ['barbell', 'dumbbells'],
      ['dumbbells'], ['barbell'], ['barbell'], ['bench', 'dumbbells'], ['full_gym'],
      ['full_gym'], ['full_gym'], ['resistance_bands'], ['dumbbells'], ['bench', 'barbell'],
      ['barbell'], ['none', 'full_gym'], ['barbell', 'full_gym'], ['barbell'], ['barbell'],
      ['dumbbells'], ['full_gym'], ['barbell'], ['pull_up_bar'], ['resistance_bands'],
      ['pull_up_bar'], ['pull_up_bar'], ['pull_up_bar'], ['barbell'], ['dumbbells', 'bench'],
    ],
  },
  legs: {
    names: [
      'Bodyweight Squat', 'Goblet Squat', 'Barbell Squat', 'Front Squat', 'Bulgarian Split Squat',
      'Lunge', 'Walking Lunge', 'Reverse Lunge', 'Step-Up', 'Leg Press',
      'Leg Extension', 'Leg Curl', 'Calf Raise', 'Seated Calf Raise', 'Hip Thrust',
      'Glute Bridge', 'Single Leg Deadlift', 'Box Jump', 'Jump Squat', 'Wall Sit',
      'Pistol Squat', 'Sissy Squat', 'Hack Squat', 'Sumo Squat', 'Goblet Lunge',
      'Dumbbell Squat', 'Resistance Band Squat', 'Nordic Curl', 'Hamstring Curl', 'Adductor Squeeze',
      'Abductor Raise', 'Single Leg Press', 'Smith Machine Squat', 'Landmine Squat', 'Zercher Squat',
      'Split Squat Jump', 'Curtsy Lunge', 'Lateral Lunge', 'Cossack Squat', 'Frog Pump',
    ],
    equipment: [
      ['none'], ['dumbbells'], ['barbell', 'full_gym'], ['barbell', 'full_gym'], ['dumbbells', 'bench'],
      ['none'], ['none', 'dumbbells'], ['none', 'dumbbells'], ['bench', 'dumbbells'], ['full_gym'],
      ['full_gym'], ['full_gym', 'resistance_bands'], ['none', 'dumbbells'], ['full_gym'], ['barbell', 'bench'],
      ['none', 'barbell'], ['dumbbells'], ['bench'], ['none'], ['none'],
      ['none'], ['none', 'full_gym'], ['full_gym'], ['dumbbells', 'barbell'], ['dumbbells'],
      ['dumbbells'], ['resistance_bands'], ['none', 'full_gym'], ['full_gym', 'resistance_bands'], ['none'],
      ['resistance_bands', 'full_gym'], ['full_gym'], ['full_gym'], ['barbell'], ['barbell'],
      ['none'], ['none', 'dumbbells'], ['none', 'dumbbells'], ['none'], ['none', 'barbell'],
    ],
  },
  shoulders: {
    names: [
      'Pike Push-Up', 'Handstand Push-Up', 'Overhead Press', 'Dumbbell Shoulder Press', 'Arnold Press',
      'Lateral Raise', 'Front Raise', 'Rear Delt Fly', 'Upright Row', 'Shrugs',
      'Face Pull', 'Cable Lateral Raise', 'Landmine Press', 'Push Press', 'Bradford Press',
      'Cuban Press', 'Y Raise', 'W Raise', 'Band Pull Apart', 'Plate Front Raise',
      'Seated Dumbbell Press', 'Machine Shoulder Press', 'Behind Neck Press', 'Lu Raise', 'Scarecrow',
      'Resistance Band Press', 'Single Arm Press', 'Z Press', 'Viking Press', 'Bottoms Up Press',
      'Kettlebell Press', 'Cable Front Raise', 'Reverse Pec Deck', 'Incline Lateral Raise', 'Leaning Lateral Raise',
      'Bus Driver', 'Plate Circles', 'Wall Slide', 'Prone Y Raise', 'Prone T Raise',
    ],
    equipment: [
      ['none'], ['none', 'full_gym'], ['barbell', 'full_gym'], ['dumbbells'], ['dumbbells'],
      ['dumbbells', 'full_gym'], ['dumbbells'], ['dumbbells', 'full_gym'], ['barbell', 'dumbbells'], ['barbell', 'dumbbells'],
      ['full_gym', 'resistance_bands'], ['full_gym'], ['barbell'], ['barbell'], ['barbell'],
      ['dumbbells'], ['dumbbells'], ['dumbbells'], ['resistance_bands'], ['dumbbells'],
      ['dumbbells', 'bench'], ['full_gym'], ['barbell'], ['dumbbells'], ['dumbbells'],
      ['resistance_bands'], ['dumbbells'], ['none'], ['barbell'], ['dumbbells'],
      ['dumbbells'], ['full_gym'], ['full_gym'], ['dumbbells', 'bench'], ['dumbbells'],
      ['dumbbells'], ['dumbbells'], ['none'], ['dumbbells', 'bench'], ['dumbbells', 'bench'],
    ],
  },
  arms: {
    names: [
      'Bicep Curl', 'Hammer Curl', 'Concentration Curl', 'Preacher Curl', 'Barbell Curl',
      'Incline Dumbbell Curl', 'Cable Curl', 'Spider Curl', 'Zottman Curl', 'Reverse Curl',
      'Tricep Dip', 'Tricep Pushdown', 'Skull Crusher', 'Overhead Tricep Extension', 'Close Grip Bench Press',
      'Diamond Push-Up', 'Kickback', 'Rope Pushdown', 'Bench Dip', 'JM Press',
      'Drag Curl', 'Cross Body Curl', 'Bayesian Curl', 'Wrist Curl', 'Reverse Wrist Curl',
      '21s Curl', 'Pinwheel Curl', 'Tricep Dips Weighted', 'Single Arm Extension', 'French Press',
      'Resistance Band Curl', 'Resistance Band Extension', 'Chin-Up', 'Ring Dip', 'Farmer Carry',
      'Plate Pinch', 'Towel Pull-Up', 'Fat Grip Curl', 'Overhead Cable Extension', 'Dumbbell Kickback',
    ],
    equipment: [
      ['dumbbells'], ['dumbbells'], ['dumbbells', 'bench'], ['barbell', 'bench'], ['barbell'],
      ['dumbbells', 'bench'], ['full_gym'], ['bench', 'barbell'], ['dumbbells'], ['barbell', 'dumbbells'],
      ['none', 'full_gym'], ['full_gym'], ['barbell', 'bench'], ['dumbbells'], ['barbell', 'bench'],
      ['none'], ['dumbbells'], ['full_gym'], ['bench'], ['barbell', 'bench'],
      ['barbell'], ['dumbbells'], ['full_gym'], ['dumbbells', 'barbell'], ['dumbbells', 'barbell'],
      ['barbell', 'dumbbells'], ['dumbbells'], ['full_gym'], ['dumbbells'], ['barbell'],
      ['resistance_bands'], ['resistance_bands'], ['pull_up_bar'], ['full_gym'], ['dumbbells', 'barbell'],
      ['dumbbells'], ['pull_up_bar'], ['dumbbells', 'barbell'], ['full_gym'], ['dumbbells'],
    ],
  },
  core: {
    names: [
      'Plank', 'Side Plank', 'Dead Bug', 'Bird Dog', 'Crunch',
      'Bicycle Crunch', 'Russian Twist', 'Leg Raise', 'Hanging Leg Raise', 'Mountain Climber',
      'Ab Wheel Rollout', 'Pallof Press', 'Wood Chop', 'V-Up', 'Hollow Hold',
      'Cable Crunch', 'Dragon Flag', 'L-Sit', 'Toe Touch', 'Flutter Kick',
      'Sit-Up', 'Reverse Crunch', 'Windshield Wiper', 'Copenhagen Plank', 'Stir the Pot',
      'Plank Up Down', 'Bear Crawl', 'Dead Bug Weighted', 'Pike Crunch', 'Standing Cable Crunch',
      'Resistance Band Pallof', 'Suitcase Carry', 'Turkish Get-Up', 'Farmer Walk', 'Sled Push',
      'Hollow Rock', 'Tuck Crunch', 'Jackknife', 'Side Bend', 'Oblique Crunch',
    ],
    equipment: [
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none', 'dumbbells'], ['none'], ['pull_up_bar'], ['none'],
      ['none', 'full_gym'], ['full_gym', 'resistance_bands'], ['full_gym', 'dumbbells'], ['none'], ['none'],
      ['full_gym'], ['bench', 'full_gym'], ['none', 'pull_up_bar'], ['none'], ['none'],
      ['none'], ['none'], ['none', 'pull_up_bar'], ['bench'], ['full_gym'],
      ['none'], ['none'], ['dumbbells'], ['none'], ['full_gym'],
      ['resistance_bands'], ['dumbbells', 'barbell'], ['dumbbells'], ['dumbbells'], ['full_gym'],
      ['none'], ['none'], ['none'], ['dumbbells'], ['none'],
    ],
  },
  cardio: {
    names: [
      'Jumping Jacks', 'High Knees', 'Butt Kicks', 'Burpees', 'Mountain Climbers',
      'Jump Rope', 'Box Step', 'Sprint Intervals', 'Stair Climb', 'Shadow Boxing',
      'Jump Squat', 'Skater Hops', 'Tuck Jumps', 'Bear Crawl', 'Inchworm',
      'Star Jump', 'Lateral Shuffle', 'Plank Jacks', 'Squat Thrust', 'Speed Skaters',
      'Running in Place', 'Side Shuffle', 'Frog Jumps', 'Seal Jacks', 'Cross Jacks',
      'Power Skip', 'A-Skip', 'B-Skip', 'Carioca', 'Grapevine',
      'Battle Ropes', 'Rowing Machine', 'Cycling', 'Elliptical', 'Stairmaster',
      'Swimming', 'Rowing Intervals', 'Tabata Burpees', 'HIIT Circuit', 'Agility Ladder',
    ],
    equipment: [
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none', 'full_gym'], ['bench', 'none'], ['none'], ['none', 'full_gym'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['full_gym'], ['full_gym'], ['full_gym'], ['full_gym'], ['full_gym'],
      ['full_gym'], ['full_gym'], ['none'], ['none'], ['full_gym'],
    ],
  },
  full_body: {
    names: [
      'Burpee', 'Thruster', 'Clean and Press', 'Turkish Get-Up', 'Man Maker',
      'Devil Press', 'Bear Complex', 'Kettlebell Swing', 'Wall Ball', 'Sled Push',
      'Farmers Walk', 'Suitcase Carry', 'Sandbag Carry', 'Dumbbell Complex', 'Barbell Complex',
      'Tabata Circuit', 'EMOM Circuit', 'AMRAP Circuit', 'CrossFit WOD', 'Full Body Circuit',
      'Bodyweight Circuit', 'Resistance Band Circuit', 'Dumbbell Circuit', 'HIIT Full Body', 'Strength Circuit',
      'Power Circuit', 'Endurance Circuit', 'Functional Circuit', 'Athletic Circuit', 'Metabolic Circuit',
    ],
    equipment: [
      ['none'], ['barbell', 'dumbbells'], ['barbell'], ['dumbbells'], ['dumbbells'],
      ['dumbbells'], ['barbell'], ['dumbbells'], ['full_gym'], ['full_gym'],
      ['dumbbells', 'barbell'], ['dumbbells'], ['full_gym'], ['dumbbells'], ['barbell'],
      ['none'], ['none'], ['none'], ['full_gym'], ['none'],
      ['none'], ['resistance_bands'], ['dumbbells'], ['none'], ['dumbbells', 'barbell'],
      ['dumbbells', 'barbell'], ['none'], ['dumbbells'], ['none'], ['none'],
    ],
  },
  stretching: {
    names: [
      'Cat Cow Stretch', 'Child Pose', 'Downward Dog', 'Pigeon Pose', 'Hip Flexor Stretch',
      'Hamstring Stretch', 'Quad Stretch', 'Calf Stretch', 'Shoulder Stretch', 'Tricep Stretch',
      'Chest Opener', 'Spinal Twist', 'Neck Stretch', 'Wrist Stretch', 'Ankle Circles',
      'World\'s Greatest Stretch', 'Foam Roll Quads', 'Foam Roll Back', 'Foam Roll IT Band', 'Foam Roll Calves',
      'Band Shoulder Stretch', 'Doorway Stretch', 'Figure Four Stretch', 'Butterfly Stretch', 'Seated Forward Fold',
      'Standing Side Bend', 'Cobra Stretch', 'Thread the Needle', 'Supine Twist', 'Happy Baby',
      'Lizard Pose', 'Frog Stretch', 'Wall Calf Stretch', 'Cross Body Shoulder', 'Overhead Tricep Stretch',
      'Wrist Flexor Stretch', 'Wrist Extensor Stretch', 'Neck Rotation', 'Chin Tuck', 'Scapular Wall Slide',
    ],
    equipment: [
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['full_gym'], ['full_gym'], ['full_gym'], ['full_gym'],
      ['resistance_bands'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
      ['none'], ['none'], ['none'], ['none'], ['none'],
    ],
  },
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function getDifficulty(index: number, muscle: MuscleGroup): Difficulty {
  if (muscle === 'stretching' || muscle === 'cardio') {
    return index < 15 ? 'beginner' : index < 30 ? 'intermediate' : 'advanced'
  }
  return index < 12 ? 'beginner' : index < 28 ? 'intermediate' : 'advanced'
}

function getCategory(muscle: MuscleGroup, index: number): ExerciseCategory {
  if (muscle === 'cardio') return 'cardio'
  if (muscle === 'stretching') return 'flexibility'
  if (muscle === 'full_body') return index % 2 === 0 ? 'compound' : 'strength'
  return index % 3 === 0 ? 'compound' : index % 3 === 1 ? 'isolation' : 'strength'
}

function getSetsReps(difficulty: Difficulty, muscle: MuscleGroup): { sets: number; reps: string; rest: number } {
  if (muscle === 'cardio') {
    return { sets: 3, reps: '30-60 sec', rest: 30 }
  }
  if (muscle === 'stretching') {
    return { sets: 2, reps: '30-45 sec hold', rest: 15 }
  }
  switch (difficulty) {
    case 'beginner':
      return { sets: 3, reps: '10-12', rest: 60 }
    case 'intermediate':
      return { sets: 4, reps: '8-12', rest: 75 }
    case 'advanced':
      return { sets: 4, reps: '6-10', rest: 90 }
  }
}

function generateExercises(): Exercise[] {
  const exercises: Exercise[] = []

  for (const [muscle, data] of Object.entries(MUSCLE_EXERCISES) as [MuscleGroup, typeof MUSCLE_EXERCISES[MuscleGroup]][]) {
    data.names.forEach((name, i) => {
      const difficulty = getDifficulty(i, muscle)
      const { sets, reps, rest } = getSetsReps(difficulty, muscle)
      const id = slugify(name)

      exercises.push({
        id,
        name,
        primaryMuscle: muscle,
        secondaryMuscle: muscle === 'full_body' ? ['core'] : [],
        category: getCategory(muscle, i),
        difficulty,
        equipment: data.equipment[i] || ['none'],
        estimatedDuration: muscle === 'cardio' ? 3 : muscle === 'stretching' ? 2 : 4,
        sets,
        reps,
        restTime: rest,
        caloriesEstimate: muscle === 'cardio' ? 8 : muscle === 'stretching' ? 2 : 5,
        description: `${name} is a ${difficulty} level ${muscle.replace('_', ' ')} exercise that targets the ${muscle} muscle group.`,
        tips: [
          'Maintain proper form throughout the movement',
          'Control the eccentric (lowering) phase',
          'Breathe steadily - exhale on exertion',
        ],
        commonMistakes: [
          'Using momentum instead of muscle control',
          'Not completing full range of motion',
          'Holding breath during the exercise',
        ],
        safetyNotes: [
          'Warm up before performing this exercise',
          'Stop if you feel sharp pain',
          'Use appropriate weight for your fitness level',
        ],
        youtubeVideoId: getExerciseVideoId(id, name, muscle),
      })
    })
  }

  return exercises
}

export const EXERCISE_LIBRARY: Exercise[] = generateExercises()

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISE_LIBRARY.find((e) => e.id === id)
}

export function searchExercises(query: {
  name?: string
  muscle?: MuscleGroup
  equipment?: Equipment
  difficulty?: Difficulty
  category?: ExerciseCategory
}): Exercise[] {
  return EXERCISE_LIBRARY.filter((e) => {
    if (query.name && !e.name.toLowerCase().includes(query.name.toLowerCase())) return false
    if (query.muscle && e.primaryMuscle !== query.muscle && !e.secondaryMuscle.includes(query.muscle)) return false
    if (query.equipment && !e.equipment.includes(query.equipment)) return false
    if (query.difficulty && e.difficulty !== query.difficulty) return false
    if (query.category && e.category !== query.category) return false
    return true
  })
}
