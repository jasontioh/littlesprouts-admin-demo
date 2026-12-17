import { addDays, format, setHours, setMinutes, startOfDay, subDays } from 'date-fns'
import type {
  AdminUser,
  Announcement,
  AttendanceRecord,
  ClassRoom,
  DailyLog,
  Guardian,
  LessonPlan,
  Relationship,
  Student,
  Teacher,
} from './types'
import { toneForIndex } from '../lib/tones'
import { PHOTO_GARDEN, PHOTO_PAINTING } from '../lib/photos'
import { seeded, toDateKey } from '../lib/utils'

/** Fixed "now" for this demo session. */
export const DEMO_NOW = new Date()
export const TODAY = startOfDay(DEMO_NOW)
export const TODAY_KEY = toDateKey(TODAY)

/** Today first, then previous school days (Mon–Fri), newest first. */
function schoolDaysBack(count: number): Date[] {
  const days: Date[] = [TODAY]
  let cursor = TODAY
  while (days.length < count) {
    cursor = subDays(cursor, 1)
    const dow = cursor.getDay()
    if (dow !== 0 && dow !== 6) days.push(cursor)
  }
  return days
}

export const ATTENDANCE_DAYS = schoolDaysBack(12)
const LOG_DAYS = schoolDaysBack(8)

/* ------------------------------------------------------------------ */
/* Teachers                                                            */
/* ------------------------------------------------------------------ */

export const seedTeachers: Teacher[] = [
  {
    id: 't1',
    name: 'Ms. Hannah Lim',
    role: 'Lead Teacher',
    email: 'hannah.lim@littlesprouts.example',
    phone: '+60 12-345 0101',
    classIds: ['c1'],
    appAccess: true,
    avatarTone: 'butter',
  },
  {
    id: 't2',
    name: 'Mr. Daniel Tan',
    role: 'Lead Teacher',
    email: 'daniel.tan@littlesprouts.example',
    phone: '+60 12-345 0102',
    classIds: ['c2'],
    appAccess: true,
    avatarTone: 'sky',
  },
  {
    id: 't3',
    name: 'Ms. Priya Nair',
    role: 'Lead Teacher',
    email: 'priya.nair@littlesprouts.example',
    phone: '+60 12-345 0103',
    classIds: ['c3'],
    appAccess: true,
    avatarTone: 'rose',
  },
  {
    id: 't4',
    name: 'Ms. Sofia Reyes',
    role: 'Lead Teacher',
    email: 'sofia.reyes@littlesprouts.example',
    phone: '+60 12-345 0104',
    classIds: ['c4'],
    appAccess: true,
    avatarTone: 'mint',
  },
  {
    id: 't5',
    name: 'Ms. Aisha Rahman',
    role: 'Assistant Teacher',
    email: 'aisha.rahman@littlesprouts.example',
    phone: '+60 12-345 0105',
    classIds: ['c1', 'c2'],
    appAccess: false,
    avatarTone: 'lilac',
  },
  {
    id: 't6',
    name: 'Mr. Marcus Wong',
    role: 'Assistant Teacher',
    email: 'marcus.wong@littlesprouts.example',
    phone: '+60 12-345 0106',
    classIds: ['c3', 'c4'],
    appAccess: true,
    avatarTone: 'sage',
  },
  {
    id: 't7',
    name: 'Ms. Chloe Ong',
    role: 'Music & Movement',
    email: 'chloe.ong@littlesprouts.example',
    phone: '+60 12-345 0107',
    classIds: [],
    appAccess: false,
    avatarTone: 'peach',
  },
]

/* ------------------------------------------------------------------ */
/* Classes                                                             */
/* ------------------------------------------------------------------ */

export const seedClasses: ClassRoom[] = [
  {
    id: 'c1',
    name: 'Sunflower Class',
    ageGroup: 'Age 3–4',
    ageOfChildren: 4,
    teacherId: 't1',
    theme: 'sun',
    room: 'Sunny Nook · Room A',
    emoji: '🌻',
  },
  {
    id: 'c2',
    name: 'Bluebird Class',
    ageGroup: 'Age 4–5',
    ageOfChildren: 5,
    teacherId: 't2',
    theme: 'sky',
    room: 'Cloud Corner · Room B',
    emoji: '🐦',
  },
  {
    id: 'c3',
    name: 'Rainbow Class',
    ageGroup: 'Age 5–6',
    ageOfChildren: 6,
    teacherId: 't3',
    theme: 'coral',
    room: 'Rainbow Loft · Room C',
    emoji: '🌈',
  },
  {
    id: 'c4',
    name: 'Little Explorers',
    ageGroup: 'Age 6',
    ageOfChildren: 6,
    teacherId: 't4',
    theme: 'leaf',
    room: 'Discovery Den · Room D',
    emoji: '🌱',
  },
]

/* ------------------------------------------------------------------ */
/* Students                                                            */
/* ------------------------------------------------------------------ */

const STUDENT_ROWS: Array<[string, number, string]> = [
  // Sunflower Class — 12
  ['Mia Chen', 4, 'c1'],
  ['Noah Lim', 3, 'c1'],
  ['Aria Patel', 4, 'c1'],
  ['Lucas Tan', 3, 'c1'],
  ['Zoe Rahman', 4, 'c1'],
  ['Ethan Wong', 3, 'c1'],
  ['Isla Fernandez', 4, 'c1'],
  ['Kai Nakamura', 3, 'c1'],
  ['Lily Nguyen', 4, 'c1'],
  ['Omar Haddad', 3, 'c1'],
  ['Chloe Pereira', 4, 'c1'],
  ['Theo Martin', 3, 'c1'],
  // Bluebird Class — 12
  ['Sophie Lee', 5, 'c2'],
  ['Arjun Kapoor', 4, 'c2'],
  ['Ella Thompson', 5, 'c2'],
  ['Adam Ismail', 4, 'c2'],
  ['Maya Rossi', 5, 'c2'],
  ['Ryan Chong', 4, 'c2'],
  ['Nur Aisyah', 5, 'c2'],
  ['Leo Fischer', 4, 'c2'],
  ['Harper James', 5, 'c2'],
  ['Daniel Kim', 4, 'c2'],
  ['Priya Menon', 5, 'c2'],
  ['Mateo Silva', 4, 'c2'],
  // Rainbow Class — 12
  ['Amelia Clark', 6, 'c3'],
  ['Yusuf Ali', 5, 'c3'],
  ['Hannah Park', 6, 'c3'],
  ['Gabriel Costa', 5, 'c3'],
  ['Sara Ibrahim', 6, 'c3'],
  ['Jacob Teo', 5, 'c3'],
  ['Olivia Brooks', 6, 'c3'],
  ['Ravi Sharma', 5, 'c3'],
  ['Emily Sato', 6, 'c3'],
  ['Amir Zaki', 5, 'c3'],
  ['Grace Liu', 6, 'c3'],
  ['Felix Wagner', 5, 'c3'],
  // Little Explorers — 12
  ['Isabella Moretti', 6, 'c4'],
  ['Kenji Tanaka', 6, 'c4'],
  ['Layla Hassan', 6, 'c4'],
  ['Samir Gupta', 6, 'c4'],
  ['Ruby Mitchell', 6, 'c4'],
  ['Henry Osei', 6, 'c4'],
  ['Natalia Lopez', 6, 'c4'],
  ['Aidan Goh', 6, 'c4'],
  ['Fatima Al-Sayed', 6, 'c4'],
  ['Oscar Lindqvist', 6, 'c4'],
  ['Chloe Dubois', 6, 'c4'],
  ['Zain Rahman', 6, 'c4'],
]

const STREETS = [
  'Maple Lane',
  'Sunflower Drive',
  'Orchard Road',
  'Lakeview Terrace',
  'Pinewood Court',
  'Harbour View',
  'Meadow Park',
  'Gardenia Close',
]
const PLATE_PREFIX = ['KLM', 'BQR', 'SLT', 'JPT', 'WBH', 'TGP']

function plate(i: number, which: number) {
  return `${PLATE_PREFIX[(i + which * 2) % PLATE_PREFIX.length]} ${1000 + ((i * 7919 + which * 3571) % 9000)}`
}

export const seedStudents: Student[] = STUDENT_ROWS.map(
  ([fullName, age, classId], i) => ({
    id: `s${i + 1}`,
    fullName,
    studentId: `LS-26-${String(101 + i)}`,
    age,
    classId,
    address: `${12 + i * 3} ${STREETS[i % STREETS.length]}, #0${1 + (i % 5)}-${10 + i}`,
    approvedPlates: i % 3 === 0 ? [plate(i, 0)] : [plate(i, 0), plate(i, 1)],
    avatarTone: toneForIndex(i * 3 + 1),
    joinedOn: format(subDays(TODAY, 90 + (i % 75)), 'd MMM yyyy'),
    allergies:
      i % 9 === 2
        ? 'Mild peanut allergy'
        : i % 13 === 5
          ? 'Dust sensitivity'
          : undefined,
  }),
)

/* ------------------------------------------------------------------ */
/* Guardians                                                           */
/* ------------------------------------------------------------------ */

const MALE_GIVEN = [
  'Wei', 'Daniel', 'Arjun', 'Lucas', 'Hakim', 'Ethan', 'Marco', 'Kenji', 'Minh',
  'Omar', 'Pedro', 'Theo', 'Jason', 'Rahul', 'Adam', 'Iskandar', 'Ryan', 'Leo',
  'James', 'Minho', 'Vijay', 'Mateo', 'Andrew', 'Yusuf', 'Jae', 'Gabriel',
  'Ibrahim', 'Jacob', 'Michael', 'Ravi', 'Thomas', 'Amir', 'David', 'Felix',
  'Robert', 'Ken', 'Hassan', 'Samir', 'Peter', 'Tom', 'Andre', 'Henry', 'Carlos',
  'Aidan', 'Tariq', 'Erik', 'Julien', 'Zain',
]

const FEMALE_GIVEN = [
  'Lina', 'Sarah', 'Meera', 'Siti', 'Nadia', 'Grace', 'Elena', 'Yuki', 'Linh',
  'Huda', 'Camila', 'Chloe', 'Jessica', 'Anjali', 'Nora', 'Maya', 'Priya',
  'Harper', 'Sofia', 'Emily', 'Aisha', 'Isabella', 'Hannah', 'Fatima', 'Layla',
  'Natalia', 'Ruby', 'Olivia', 'Amelia', 'Sara', 'Nina', 'Laura', 'Anna',
  'Diana', 'Yumi', 'Rania', 'Mira', 'Sonia', 'Claire', 'Rosa', 'Abena', 'Lucia',
  'Wen', 'Salma', 'Astrid', 'Amelie', 'Farah', 'Ivy',
]

function buildGuardians(): Guardian[] {
  const guardians: Guardian[] = []
  const byEmail = new Map<string, Omit<Guardian, 'id'>>()
  let seq = 1

  const add = (
    rawName: string,
    relationship: Relationship,
    studentId: string,
    primary: boolean,
    index: number,
  ) => {
    const slug = rawName.toLowerCase().replace(/[^a-z\s]/g, '').trim().replace(/\s+/g, '.')
    const baseEmail = `${slug}@example.com`
    const existing = byEmail.get(baseEmail)
    if (existing) {
      if (!existing.studentIds.includes(studentId)) existing.studentIds.push(studentId)
      if (primary) existing.primaryContact = true
      return
    }
    let email = baseEmail
    let n = 2
    while (byEmail.has(email)) {
      email = `${slug}${n}@example.com`
      n++
    }
    const phone = `+60 1${2 + (seq % 8)}-${String(300 + ((seq * 37) % 700)).padStart(3, '0')} ${String(1000 + ((seq * 271) % 9000))}`
    const appAccess: Guardian['appAccess'] = primary
      ? index % 3 !== 2
        ? 'connected'
        : 'invite'
      : index % 4 === 0
        ? 'connected'
        : 'invite'
    const record = {
      fullName: rawName,
      email,
      phone,
      relationship,
      studentIds: [studentId],
      primaryContact: primary,
      appAccess,
    }
    byEmail.set(baseEmail, record)
    guardians.push({ id: `g${seq++}`, ...record })
  }

  seedStudents.forEach((student, i) => {
    const surname = student.fullName.split(' ').slice(-1)[0]
    const mother = `${FEMALE_GIVEN[i % FEMALE_GIVEN.length]} ${surname}`
    const father = `${MALE_GIVEN[i % MALE_GIVEN.length]} ${surname}`
    const singleParent = i % 6 === 5

    if (singleParent) {
      add(mother, 'Mother', student.id, true, i)
    } else if (i % 2 === 0) {
      add(mother, 'Mother', student.id, true, i)
      add(father, 'Father', student.id, false, i)
    } else {
      add(father, 'Father', student.id, true, i)
      add(mother, 'Mother', student.id, false, i)
    }

    if (i % 13 === 7) {
      const grandparent = `${FEMALE_GIVEN[(i + 17) % FEMALE_GIVEN.length]} ${surname}`
      add(grandparent, 'Grandparent', student.id, false, i + 3)
    }
  })

  // Keep the map in sync when guardians were shared across siblings.
  for (const g of guardians) {
    const match = [...byEmail.values()].find((r) => r.email === g.email)
    if (match) g.studentIds = match.studentIds
  }
  return guardians
}

export const seedGuardians: Guardian[] = buildGuardians()

/* ------------------------------------------------------------------ */
/* Daily logs                                                          */
/* ------------------------------------------------------------------ */

const ASSISTANT: Record<string, string> = { c1: 't5', c2: 't5', c3: 't6', c4: 't6' }

const BREAKFASTS = ['Oatmeal & banana', 'Wholegrain toast & milk', 'Fruit yoghurt bowl']
const LUNCHES = [
  'Rice, grilled chicken & greens',
  'Tomato pasta & sweet corn',
  'Fish porridge & bok choy',
]
const SNACKS = ['Apple slices & milk', 'Crackers & orange segments', 'Banana & water']
const LEARNING_NOTES = [
  'Phonics circle time — letter of the week: Bb',
  'Counting station: building towers to 20 with blocks',
  'Story circle: retelling “The Very Hungry Caterpillar”',
  'Colour mixing at the sensory table',
  'Show & tell: sharing our favourite books',
  'Shape hunt around the classroom',
  'Pattern play with coloured beads',
]
const OUTDOOR_NOTES = [
  'Outdoor play — running games on the lawn',
  'Sandpit adventures & water channel play',
  'Mini garden time — watering the sunflowers',
  'Balance bikes and obstacle course',
  'Bubble science in the courtyard',
  'Nature walk — collecting fallen leaves',
  'Parachute games with Bluebird Class',
]
const HEALTH_SYMPTOMS = [
  'Mild runny nose',
  'Slight cough after playtime',
  'Tummy ache after snack',
  'Small scrape on knee from trike play',
]

function atTime(day: Date, h: number, m: number) {
  return setMinutes(setHours(day, h), m)
}

function minutesAgo(mins: number) {
  return new Date(DEMO_NOW.getTime() - mins * 60000)
}

function pickStudents(students: Student[], count: number, seed: number) {
  return [...students]
    .sort(
      (a, b) =>
        seeded(seed + Number(a.id.slice(1)) * 3.17) -
        seeded(seed + Number(b.id.slice(1)) * 3.17),
    )
    .slice(0, count)
    .map((s) => s.id)
}

function buildLogs(): DailyLog[] {
  const logs: DailyLog[] = []
  let seq = 1
  const nextId = () => `l${seq++}`
  const templateSlots = [200, 150, 115, 80, 55, 25]

  LOG_DAYS.forEach((day, dayIdx) => {
    const isTodayDay = dayIdx === 0
    seedClasses.forEach((cls, classIdx) => {
      const kids = seedStudents.filter((s) => s.classId === cls.id)
      const assistant = ASSISTANT[cls.id]
      const teacherFor = (slot: number) =>
        (dayIdx + classIdx + slot) % 3 === 0 ? assistant : cls.teacherId
      const timeOf = (slot: number, h: number, m: number) =>
        isTodayDay ? minutesAgo(templateSlots[slot] + classIdx * 4) : atTime(day, h, m)
      const baseSeed = dayIdx * 100 + classIdx * 10

      logs.push({
        id: nextId(),
        loggedAt: timeOf(0, 8, 45).toISOString(),
        teacherId: teacherFor(0),
        activity: 'meal',
        studentIds: pickStudents(kids, 7, baseSeed + 1),
        mealType: BREAKFASTS[dayIdx % BREAKFASTS.length],
      })

      logs.push({
        id: nextId(),
        loggedAt: timeOf(1, 9, 45).toISOString(),
        teacherId: teacherFor(1),
        activity: 'activity',
        category: 'learning',
        studentIds: pickStudents(kids, 8, baseSeed + 2),
        note: LEARNING_NOTES[(dayIdx + classIdx) % LEARNING_NOTES.length],
        media: dayIdx === 0 && classIdx === 0 ? [PHOTO_PAINTING] : undefined,
      })

      logs.push({
        id: nextId(),
        loggedAt: timeOf(2, 10, 45).toISOString(),
        teacherId: teacherFor(2),
        activity: 'activity',
        category: 'activity',
        studentIds: pickStudents(kids, 6, baseSeed + 3),
        note: OUTDOOR_NOTES[(dayIdx + classIdx) % OUTDOOR_NOTES.length],
        media: dayIdx === 0 && classIdx === 0 ? [PHOTO_GARDEN] : undefined,
      })

      logs.push({
        id: nextId(),
        loggedAt: timeOf(3, 12, 15).toISOString(),
        teacherId: teacherFor(3),
        activity: 'meal',
        studentIds: pickStudents(kids, 8, baseSeed + 4),
        mealType: LUNCHES[(dayIdx + classIdx) % LUNCHES.length],
        note: (dayIdx + classIdx) % 4 === 0 ? 'Most children asked for seconds!' : undefined,
      })

      const napStart = isTodayDay
        ? new Date(DEMO_NOW.getTime() - 85 * 60000)
        : atTime(day, 13, 0)
      const napEnd = isTodayDay
        ? new Date(DEMO_NOW.getTime() - 30 * 60000)
        : atTime(day, 14, 40)
      logs.push({
        id: nextId(),
        loggedAt: timeOf(4, 13, 0).toISOString(),
        teacherId: teacherFor(4),
        activity: 'nap',
        studentIds: pickStudents(kids, 9, baseSeed + 5),
        sleepStart: napStart.toISOString(),
        sleepEnd: napEnd.toISOString(),
        note: (dayIdx + classIdx) % 5 === 0 ? 'Everyone settled quickly today.' : undefined,
      })

      logs.push({
        id: nextId(),
        loggedAt: timeOf(5, 15, 30).toISOString(),
        teacherId: teacherFor(5),
        activity: 'meal',
        studentIds: pickStudents(kids, 7, baseSeed + 6),
        mealType: SNACKS[(dayIdx + classIdx) % SNACKS.length],
      })

      if (cls.id === 'c1' || cls.id === 'c2') {
        logs.push({
          id: nextId(),
          loggedAt: (isTodayDay ? minutesAgo(135) : atTime(day, 11, 10)).toISOString(),
          teacherId: assistant,
          activity: 'diaper',
          studentIds: pickStudents(kids, cls.id === 'c1' ? 2 : 1, baseSeed + 7),
        })
        logs.push({
          id: nextId(),
          loggedAt: (isTodayDay ? minutesAgo(70) : atTime(day, 14, 50)).toISOString(),
          teacherId: assistant,
          activity: 'diaper',
          studentIds: pickStudents(kids, 2, baseSeed + 8),
        })
      }

      if ((dayIdx + classIdx) % 3 === 0) {
        logs.push({
          id: nextId(),
          loggedAt: (isTodayDay ? minutesAgo(95) : atTime(day, 11, 40)).toISOString(),
          teacherId: cls.teacherId,
          activity: 'temperature',
          studentIds: pickStudents(kids, 1, baseSeed + 9),
          temperature: Number((36.6 + ((dayIdx + classIdx) % 4) * 0.1).toFixed(1)),
          note: 'Routine temperature check — within normal range.',
        })
      }

      if ((dayIdx + classIdx) % 4 === 1) {
        logs.push({
          id: nextId(),
          loggedAt: (isTodayDay ? minutesAgo(165) : atTime(day, 10, 20)).toISOString(),
          teacherId: assistant,
          activity: 'health',
          studentIds: pickStudents(kids, 1, baseSeed + 10),
          healthy: false,
          symptoms: HEALTH_SYMPTOMS[(dayIdx + classIdx) % HEALTH_SYMPTOMS.length],
          medicine: 'None — parents notified, child resting comfortably',
        })
      }

      if ((dayIdx + classIdx) % 7 === 0) {
        logs.push({
          id: nextId(),
          loggedAt: (isTodayDay ? minutesAgo(180) : atTime(day, 10, 5)).toISOString(),
          teacherId: assistant,
          activity: 'bath',
          studentIds: pickStudents(kids, 1, baseSeed + 11),
          note: 'Quick freshen-up after messy play.',
        })
      }
    })
  })

  return logs.sort(
    (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime(),
  )
}

export const seedLogs: DailyLog[] = buildLogs()

/* ------------------------------------------------------------------ */
/* Attendance                                                          */
/* ------------------------------------------------------------------ */

function buildAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = []
  const todayAbsent = new Set(['s6', 's21', 's33'])

  ATTENDANCE_DAYS.forEach((day, dayIdx) => {
    const dateKey = toDateKey(day)
    seedClasses.forEach((cls, classIdx) => {
      const kids = seedStudents.filter((s) => s.classId === cls.id)
      const statuses: Record<string, 'present' | 'absent'> = {}
      kids.forEach((kid, kidIdx) => {
        if (dayIdx === 0) {
          statuses[kid.id] = todayAbsent.has(kid.id) ? 'absent' : 'present'
        } else {
          statuses[kid.id] =
            seeded(dayIdx * 131 + classIdx * 17 + kidIdx * 7 + 3) > 0.955
              ? 'absent'
              : 'present'
        }
      })
      records.push({
        id: `${cls.id}-${dateKey}`,
        date: dateKey,
        classId: cls.id,
        teacherId: cls.teacherId,
        statuses,
      })
    })
  })

  return records
}

export const seedAttendance: AttendanceRecord[] = buildAttendance()

/* ------------------------------------------------------------------ */
/* Lesson plans                                                        */
/* ------------------------------------------------------------------ */

const planDate = (offset: number) => toDateKey(addDays(TODAY, offset))

export const seedLessonPlans: LessonPlan[] = [
  {
    id: 'lp1',
    date: planDate(0),
    time: '09:30',
    subject: 'Phonics & Early Literacy',
    teacherId: 't1',
    classIds: ['c1'],
    numberOfChildren: 12,
    ageOfChildren: 4,
    contentStandard: 'Recognise and name letters of the alphabet.',
    learningStandard: 'Identify the sound and shape of the letter Bb.',
    learningOutcomes:
      'Children can trace the letter Bb and name three words that begin with the B sound.',
    activityOfLesson:
      'Sing the Bb sound song, build Bb with play dough, then hunt for Bb picture cards hidden around the room.',
    materials: 'Letter cards, play dough, picture cards, sand tray',
    notes: 'Keep the letter hunt short and playful; praise every attempt.',
    workResults: ['Activity book'],
  },
  {
    id: 'lp2',
    date: planDate(0),
    time: '11:00',
    subject: 'Numbers & Patterns',
    teacherId: 't2',
    classIds: ['c2'],
    numberOfChildren: 12,
    ageOfChildren: 5,
    contentStandard: 'Count objects and recognise simple repeating patterns.',
    learningStandard: 'Sort and arrange objects into ABAB patterns.',
    learningOutcomes: 'Children can count to 20 and build an ABAB pattern with coloured blocks.',
    activityOfLesson:
      'Block pattern “trains”, a dice counting game, and a pattern hunt around the classroom.',
    materials: 'Counting blocks, dice, pattern mats',
    notes: 'Pair confident counters with friends who need a buddy.',
    workResults: ['Math workbook', 'Activity book'],
  },
  {
    id: 'lp3',
    date: planDate(0),
    time: '14:30',
    subject: 'Creative Studio: Finger Painting',
    teacherId: 't3',
    classIds: ['c3'],
    numberOfChildren: 12,
    ageOfChildren: 6,
    contentStandard: 'Explore colour mixing through sensory art.',
    learningStandard: 'Mix primary colours to create secondary colours.',
    learningOutcomes: 'Children can name the new colours they create and describe the texture.',
    activityOfLesson:
      'Mix primary colours with fingers and paint a collaborative class rainbow mural.',
    materials: 'Washable paint, butcher paper, aprons, wipes',
    notes: 'Hang the mural in the corridor to dry.',
    workResults: ['Activity book'],
  },
  {
    id: 'lp4',
    date: planDate(1),
    time: '09:00',
    subject: 'Mini Scientists: Nature Walk',
    teacherId: 't4',
    classIds: ['c4'],
    numberOfChildren: 12,
    ageOfChildren: 6,
    contentStandard: 'Observe and describe living things in the local environment.',
    learningStandard: 'Collect, compare and sort natural objects by a chosen attribute.',
    learningOutcomes: 'Children can describe two differences between the leaves they collect.',
    activityOfLesson:
      'Walk around the school garden, collect fallen leaves, then sort and sketch them in small groups.',
    materials: 'Magnifying glasses, collection bags, leaf chart, clipboards',
    notes: 'Check the weather before heading out.',
    workResults: ['Activity book'],
  },
  {
    id: 'lp5',
    date: planDate(1),
    time: '10:30',
    subject: 'Music & Movement',
    teacherId: 't7',
    classIds: ['c1', 'c2'],
    numberOfChildren: 24,
    ageOfChildren: 4,
    contentStandard: 'Respond to rhythm through movement and sound.',
    learningStandard: 'Keep a steady beat with shakers and body percussion.',
    learningOutcomes: 'Children can join a steady beat and follow a stop-and-start signal.',
    activityOfLesson: 'Shaker warm-ups, freeze-dance rhythms and a scarf movement story.',
    materials: 'Shakers, scarves, tambourine, speaker',
    workResults: [],
  },
  {
    id: 'lp6',
    date: planDate(2),
    time: '09:15',
    subject: 'Story Time & Puppets',
    teacherId: 't1',
    classIds: ['c1'],
    numberOfChildren: 12,
    ageOfChildren: 4,
    contentStandard: 'Listen and respond to stories with understanding.',
    learningStandard: 'Retell a familiar story using puppets and picture props.',
    learningOutcomes: 'Children can recall the order of three events from the story.',
    activityOfLesson: 'Read “The Very Hungry Caterpillar” and retell it together with puppets and fruit props.',
    materials: 'Story book, fruit props, puppet set',
    notes: 'Invite quiet children to hold a puppet first.',
    workResults: [],
  },
  {
    id: 'lp7',
    date: planDate(3),
    time: '09:45',
    subject: 'Social & Emotional Learning: Sharing & Turn-Taking',
    teacherId: 't3',
    classIds: ['c3'],
    numberOfChildren: 12,
    ageOfChildren: 6,
    contentStandard: 'Recognise feelings and practise cooperative play.',
    learningStandard: 'Ask for a turn politely and wait for a short turn.',
    learningOutcomes: 'Children can name a feeling and use the phrase “May I have a turn, please?”',
    activityOfLesson: 'Feelings charades, a shared drawing game with a turn-taking timer, and a circle reflection.',
    materials: 'Feelings cards, timer, cooperative games',
    notes: 'Model the language slowly and celebrate kind turns.',
    workResults: [],
  },
  {
    id: 'lp8',
    date: planDate(-1),
    time: '09:30',
    subject: 'Fine Motor Skills: Play Dough Bakery',
    teacherId: 't4',
    classIds: ['c4'],
    numberOfChildren: 12,
    ageOfChildren: 6,
    contentStandard: 'Develop fine motor control through sensory play.',
    learningStandard: 'Roll, pinch and shape dough with control.',
    learningOutcomes: 'Children can create three different “bakery treats” and describe how they made them.',
    activityOfLesson: 'Set up a pretend bakery and shape play dough treats using cookie cutters and rolling pins.',
    materials: 'Play dough, cookie cutters, rolling pins, trays',
    notes: 'Great session — children loved taking orders from each other!',
    workResults: ['Activity book'],
  },
]

/* ------------------------------------------------------------------ */
/* Announcements                                                       */
/* ------------------------------------------------------------------ */

const hoursAgo = (h: number) => new Date(DEMO_NOW.getTime() - h * 3600000).toISOString()

export const seedAnnouncements: Announcement[] = [
  {
    id: 'a1',
    kind: 'class',
    title: 'Sunflower Class Picnic Day',
    description:
      "We're heading to the botanic gardens on Friday! Please pack a hat, a water bottle, and a light snack for your little one.",
    classId: 'c1',
    publishedAt: hoursAgo(20),
    createdAt: hoursAgo(26),
  },
  {
    id: 'a2',
    kind: 'class',
    title: 'Show & Tell: My Favourite Book',
    description: 'Each child is invited to bring one favourite book to share with the class on Thursday.',
    classId: 'c2',
    publishedAt: hoursAgo(44),
    createdAt: hoursAgo(50),
  },
  {
    id: 'a3',
    kind: 'class',
    title: 'Field Trip Permission Slips',
    description: 'Please return the signed permission slip for our science centre visit by Monday.',
    classId: 'c3',
    publishedAt: null,
    createdAt: hoursAgo(5),
  },
  {
    id: 'a4',
    kind: 'class',
    title: 'Graduation Photo Day',
    description: 'Our little explorers will take their graduation photos on Wednesday at 10:00 am. Smart-casual outfits please!',
    classId: 'c4',
    publishedAt: hoursAgo(72),
    createdAt: hoursAgo(80),
  },
  {
    id: 'a5',
    kind: 'student',
    title: 'Mia did a wonderful job sharing today!',
    description: 'Mia helped a new friend settle in at breakfast and shared her crayons without being asked. We are so proud of her!',
    studentId: 's1',
    publishedAt: hoursAgo(3),
    createdAt: hoursAgo(4),
  },
  {
    id: 'a6',
    kind: 'student',
    title: 'Please bring a light jacket tomorrow',
    description: 'The weather forecast says it will be breezy tomorrow — a light jacket in the cubby would be great.',
    studentId: 's8',
    publishedAt: null,
    createdAt: hoursAgo(2),
  },
  {
    id: 'a7',
    kind: 'student',
    title: 'Great progress in reading!',
    description: 'Ella read a whole short story aloud to the class today. What a milestone — please celebrate with her at home!',
    studentId: 's15',
    publishedAt: hoursAgo(28),
    createdAt: hoursAgo(30),
  },
  {
    id: 'a8',
    kind: 'student',
    title: 'Allergy reminder for snack time',
    description: 'A gentle reminder to pack nut-free snacks for Arjun. Thank you for helping keep our classroom safe!',
    studentId: 's14',
    publishedAt: hoursAgo(52),
    createdAt: hoursAgo(55),
  },
]

/* ------------------------------------------------------------------ */
/* Admin users                                                         */
/* ------------------------------------------------------------------ */

export const seedUsers: AdminUser[] = [
  {
    id: 'u1',
    name: 'Olivia Chen',
    email: 'olivia.chen@littlesprouts.example',
    role: 'Principal · Administrator',
    linkedTo: 'Admin',
    status: 'active',
    lastActive: hoursAgo(0.1),
    avatarTone: 'peach',
  },
  {
    id: 'u2',
    name: 'Hannah Lim',
    email: 'hannah.lim@littlesprouts.example',
    role: 'Teacher',
    linkedTo: 't1',
    status: 'active',
    lastActive: hoursAgo(1),
    avatarTone: 'butter',
  },
  {
    id: 'u3',
    name: 'Daniel Tan',
    email: 'daniel.tan@littlesprouts.example',
    role: 'Teacher',
    linkedTo: 't2',
    status: 'active',
    lastActive: hoursAgo(2.4),
    avatarTone: 'sky',
  },
  {
    id: 'u4',
    name: 'Grace Lim',
    email: 'grace.lim@littlesprouts.example',
    role: 'Front Office',
    linkedTo: 'Admin',
    status: 'active',
    lastActive: hoursAgo(0.6),
    avatarTone: 'mint',
  },
  {
    id: 'u5',
    name: 'Priya Nair',
    email: 'priya.nair@littlesprouts.example',
    role: 'Teacher',
    linkedTo: 't3',
    status: 'invited',
    lastActive: null,
    avatarTone: 'rose',
  },
]
