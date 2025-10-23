import { Component, OnInit } from '@angular/core';
import * as XLSX from 'xlsx';


interface Exam {
  code: string;
  versio: number;
  subjectId: string;
  title: string;
  course: string;
  level: number;
  lec: number;
  oe: number;
  dept: string;
  day: string;
  time: string;
  room: string;
  instructor: string;
}

interface ScheduleItem {
  course: string;
  time: string;
  subjectId: string;
  color: string;
}

interface ScheduleGrid {
  [key: string]: { [key: string]: ScheduleItem };
}

interface Conflict {
  type: string;
  details: string;
  COURSE: string[];
  timeSlot: string;
  INSTRUCTOR?: string;
  ROOM?: string;
}


@Component({
  selector: 'app-scheduler',
  templateUrl: './scheduler.component.html',
  styleUrls: ['./scheduler.component.css']
})

export class SchedulerComponent implements OnInit {

  exams: Exam[] = [];
  generatedSchedule: any[] = [];
  scheduleGrid: ScheduleGrid = {};
  courses: string[] = [];
  timeSlots: string[] = [
    '7:30-9:00',
    '9:00-10:30',
    '10:30-12:00',
    '12:00-1:30',
    '1:30-3:00',
    '3:00-4:30',
    '4:30-6:00',
    '6:00-7:30'
  ];

  days = ['Day 1', 'Day 2', 'Day 3'];
  rooms = Array.from({ length: 81 }, (_, i) => `Room ${i + 1}`);
  
  dataImported = false;
  scheduleGenerated = false;
  conflictsDetected = false;
  conflicts: Conflict[] = [];

  colorMap: { [key: string]: string } = {};

  constructor() {}

  ngOnInit(): void {}


onFileSelected(event: any): void {
  const file: File = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });

      // Get the first sheet name
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Convert sheet to JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      this.parseExcelData(jsonData);
      this.dataImported = true;
    };
    reader.readAsArrayBuffer(file);
  }
}

parseExcelData(data: any[]): void {
  this.exams = data.map((obj: any) => ({
    code: obj.CODE || '',
    versio: obj.VERSION || '',
    subjectId: obj['SUBJECT ID'] || obj.SUBJECTID || obj.SUBJECT_ID || '',
    title: obj['DESCRIPTIVE TITLE'] || obj.DESCRIPTIVE_TITLE || '',
    course: obj.COURSE || '',
    level: parseInt(obj.level) || 1,
    lec: parseInt(obj.LEC) || 3,
    oe: parseInt(obj.LEC) || 0,
    dept: obj.DEPT || '',
    day: '',
    time: '',
    room: '',
    instructor: obj.INSTRUCTOR || ''
  }));

  console.log('Imported Exams from Excel:', this.exams);
}

  
  
  // Generate exam schedule
  // generateExamSchedule(): void {
  //   if (this.exams.length === 0) {
  //     alert('Please import exams first');
  //     return;
  //   }

  //   this.generatedSchedule = [];
  //   const scheduleMap: { [key: string]: { day: number; slot: number; room: number } } = {};
  //    const subjectTimeMap = new Map<string, { day: number; slot: number; room: number }>();

  //   let dayIndex = 0;
  //   let slotIndex = 0;
  //   let roomIndex = 0;

  //   for (const exam of this.exams) {
  //     if (dayIndex >= this.days.length) {
  //       alert('Not enough capacity for all exams!');
  //       break;
  //     }
      
  //     // 👇 create a key based on subjectId + level
  //   const subjectKey = `${exam.subjectId}-${exam.level}`;

  //   // ✅ if this subjectId + level already has a time, reuse the same
  //   if (subjectTimeMap.has(subjectKey)) {
  //     const { day, slot, room } = subjectTimeMap.get(subjectKey)!;
  //     exam.day = this.days[day];
  //     exam.time = this.timeSlots[slot];
  //     exam.room = this.rooms[room];
  //   } else {
  //     // assign new day, slot, room
  //     exam.day = this.days[dayIndex];
  //     exam.time = this.timeSlots[slotIndex];
  //     exam.room = this.rooms[roomIndex];

  //     // store for reuse later
  //     subjectTimeMap.set(subjectKey, { day: dayIndex, slot: slotIndex, room: roomIndex });

  //     // update indexes
  //     roomIndex++;
  //     if (roomIndex >= this.rooms.length) {
  //       roomIndex = 0;
  //       slotIndex++;
  //     }
  //     if (slotIndex >= this.timeSlots.length) {
  //       slotIndex = 0;
  //       dayIndex++;
  //     }
  //   }

  //     // Check if course already has a slot on this day
  //     const courseKey = exam.course;
  //     if (!scheduleMap[courseKey]) {
  //       scheduleMap[courseKey] = { day: dayIndex, slot: slotIndex, room: roomIndex };
  //     }

  //     let slot = scheduleMap[courseKey];

  //   // 🧠 Check for room conflict: same day and same time
  //   let conflict = this.generatedSchedule.find(
  //     s =>
  //       s.room === this.rooms[slot.room] &&
  //       s.day === this.days[slot.day] &&
  //       s.time === this.timeSlots[slot.slot]
  //   );

  //   // 🧱 If conflict found, find next available room or time
  //   while (conflict) {
  //     roomIndex++;
  //     if (roomIndex >= this.rooms.length) {
  //       roomIndex = 0;
  //       slotIndex++;
  //     }
  //     if (slotIndex >= this.timeSlots.length) {
  //       slotIndex = 0;
  //       dayIndex++;
  //     }
  //     if (dayIndex >= this.days.length) {
  //       alert('No more available slots for scheduling.');
  //       return;
  //     }

  //     // Update slot reference
  //     slot = { day: dayIndex, slot: slotIndex, room: roomIndex };

  //     // Check again for conflict after moving to next slot
  //     conflict = this.generatedSchedule.find(
  //       s =>
  //         s.room === this.rooms[slot.room] &&
  //         s.day === this.days[slot.day] &&
  //         s.time === this.timeSlots[slot.slot]
  //     );
  //   }

      
  //     const scheduleItem = {
  //       CODE: exam.code,
  //       SUBJECT_ID: exam.subjectId,
  //       DESCRIPTIVE_TITLE: exam.title,
  //       COURSE: exam.course,
  //       INSTRUCTOR: exam.instructor,
  //       DEPT: exam.dept,
  //       OE: exam.oe,
  //       DAY: this.days[slot.day],
  //       SLOT: this.timeSlots[slot.slot],
  //       ROOM: this.rooms[slot.room]
  //     };

  //     this.generatedSchedule.push(scheduleItem);

      
  //     // Move to next slot
  //     roomIndex++;
  //     if (roomIndex >= this.rooms.length) {
  //       roomIndex = 0;
  //       slotIndex++;
  //     }
  //     if (slotIndex >= this.timeSlots.length) {
  //       slotIndex = 0;
  //       dayIndex++;
  //     }
  //     if (dayIndex >= this.days.length) break;
  //   }

  //   this.scheduleGenerated = true;
  //   this.buildScheduleGrid();
  //   console.log('Generated Schedule:', this.generatedSchedule);
  // }

  generateExamSchedule(): void {
  if (this.exams.length === 0) {
    alert('Please import exams first');
    return;
  }

  this.generatedSchedule = [];
  this.scheduleGenerated = false;

  const subjectTimeMap = new Map<string, { day: number; slot: number }>();
  const usedRooms: { [key: string]: Set<string> } = {}; // key = `${day}-${slot}`

  let dayIndex = 0;
  let slotIndex = 0;

  for (const exam of this.exams) {
    // Limit to 3 days only
    if (dayIndex >= this.days.length) {
      alert('Reached the 3-day exam limit. Some exams are unscheduled.');
      continue;
    }

    const subjectKey = `${exam.subjectId}-${exam.title}`;

    // ✅ Reuse same day & time for same subject, different room per code
    if (subjectTimeMap.has(subjectKey)) {
      const { day, slot } = subjectTimeMap.get(subjectKey)!;
      const roomKey = `${day}-${slot}`;
      if (!usedRooms[roomKey]) usedRooms[roomKey] = new Set();

      // Find the next available unused room
      const availableRoom = this.rooms.find(r => !usedRooms[roomKey].has(r));
      if (!availableRoom) continue;
  //       {
  //       // No more rooms available at this time → go to next time slot
  //       slotIndex++;
  //       if (slotIndex >= this.timeSlots.length) {
  //         slotIndex = 0;
  //         dayIndex++;
  //       }
  //       // if (dayIndex >= this.days.length) break;
  //       // continue;
  //       if (dayIndex >= this.days.length) {
  // console.warn('No more available day/slot combinations. Some exams skipped.');
    // }
      

      usedRooms[roomKey].add(availableRoom);

      this.generatedSchedule.push({
        CODE: exam.code,
        SUBJECT_ID: exam.subjectId,
        DESCRIPTIVE_TITLE: exam.title,
        COURSE: exam.course,
        INSTRUCTOR: exam.instructor,
        DEPT: exam.dept,
        OE: exam.oe,
        DAY: this.days[day],
        SLOT: this.timeSlots[slot],
        ROOM: availableRoom
      });

    } 
    else {
      // 🧩 Assign new day & slot for new subject
      let assigned = false;

      while (!assigned) {
        const roomKey = `${dayIndex}-${slotIndex}`;
        if (!usedRooms[roomKey]) usedRooms[roomKey] = new Set();

        // Find available room
        const availableRoom = this.rooms.find(r => !usedRooms[roomKey].has(r));

        if (availableRoom) {
          usedRooms[roomKey].add(availableRoom);
          subjectTimeMap.set(subjectKey, { day: dayIndex, slot: slotIndex });

          this.generatedSchedule.push({
            CODE: exam.code,
            SUBJECT_ID: exam.subjectId,
            DESCRIPTIVE_TITLE: exam.title,
            COURSE: exam.course,
            INSTRUCTOR: exam.instructor,
            DEPT: exam.dept,
            OE: exam.oe,
            DAY: this.days[dayIndex],
            SLOT: this.timeSlots[slotIndex],
            ROOM: availableRoom
          });

          assigned = true;
        } else {
                   // If all 81 rooms used → go to next slot
          slotIndex++;
  //         if (!availableRoom) {
  // slotIndex++;
  if (slotIndex >= this.timeSlots.length) {
    slotIndex = 0;
    dayIndex++;

    // if (dayIndex >= this.days.length) {
    //   dayIndex = 0;
    // }
       }
  // continue; // Try next slot
     }

          // if (slotIndex >= this.timeSlots.length) {
          //   slotIndex = 0;
          //   dayIndex++;
          // }

          
          // if (dayIndex >= this.days.length) {
          //   alert('No more available day/slot combinations for scheduling.');
          //   return;
          // }
        }
      }
    }
  

  this.scheduleGenerated = true;
  this.buildScheduleGrid();
  console.log('Generated Schedule:', this.generatedSchedule);
    }

  

  // Detect conflicts in the schedule
  detectConflicts(): void {
    if (this.generatedSchedule.length === 0) {
      alert('Generate a schedule first');
      return;
    }
  
    this.conflicts = [];
  
    // 1. Detect instructor conflicts (same instructor, same time slot)
    const instructorTimeMap: { [key: string]: any[] } = {};
    
    this.generatedSchedule.forEach(item => {
      const key = `${item.instructor}_${item.day}_${item.time}`;
      if (!instructorTimeMap[key]) {
        instructorTimeMap[key] = [];
      }
      instructorTimeMap[key].push(item);
    });

    Object.keys(instructorTimeMap).forEach(key => {
      const items = instructorTimeMap[key];
      if (items.length > 1) {
        this.conflicts.push({
          type: 'Instructor Conflict',
          details: `Instructor "${items[0].instructor}" is scheduled for multiple exams at the same time`,
          COURSE: items.map(i => i.course),
          timeSlot: `${items[0].day} - ${items[0].time}`,
          INSTRUCTOR: items[0].instructor
        });
      }
    });

    // 2. Detect room conflicts (same room, same time slot)
    const roomTimeMap: { [key: string]: any[] } = {};
    
    this.generatedSchedule.forEach(item => {
      const key = `${item.room}_${item.day}_${item.time}`;
      if (!roomTimeMap[key]) {
        roomTimeMap[key] = [];
      }
      roomTimeMap[key].push(item);
    });

    Object.keys(roomTimeMap).forEach(key => {
      const items = roomTimeMap[key];
      if (items.length > 1) {
        this.conflicts.push({
          type: 'Room Conflict',
          details: `Room "${items[0].room}" is double-booked`,
          COURSE: items.map(i => i.course),
          timeSlot: `${items[0].day} - ${items[0].time}`,
          ROOM: items[0].room
        });
      }
    });

    // 3. Detect student conflicts (same course level at same time)
    const courseYearTimeMap: { [key: string]: any[] } = {};
    
    this.generatedSchedule.forEach(item => {
      // Extract year level from course (e.g., "BSIT - 3" -> "3")
      const yearMatch = item.course.match(/(\d+)$/);
      const year = yearMatch ? yearMatch[1] : null;
      
      if (year) {
        const program = item.course.split('-')[0].trim(); // e.g., "BSIT"
        const key = `${program}_${year}_${item.day}_${item.time}`;
        
        if (!courseYearTimeMap[key]) {
          courseYearTimeMap[key] = [];
        }
        courseYearTimeMap[key].push(item);
      }
    });

    Object.keys(courseYearTimeMap).forEach(key => {
      const items = courseYearTimeMap[key];
      if (items.length > 1) {
        // Check if courses are different (different sections of same year)
        const uniqueCourses = [...new Set(items.map(i => i.course))];
        if (uniqueCourses.length > 1) {
          this.conflicts.push({
            type: 'Student Conflict',
            details: `Multiple sections of same year level scheduled simultaneously`,
            COURSE: uniqueCourses,
            timeSlot: `${items[0].day} - ${items[0].time}`
          });
        }
      }
    });

    // 4. Detect capacity issues (too many students for one room)
    this.generatedSchedule.forEach(item => {
      const roomCapacity = 30; // Assume 30 students per room
      if (item.oe > roomCapacity) {
        this.conflicts.push({
          type: 'Capacity Conflict',
          details: `${item.oe} students exceed room capacity of ${roomCapacity}`,
          COURSE: [item.course],
          timeSlot: `${item.day} - ${item.time}`,
          ROOM: item.room
        });
      }
    });

    this.conflictsDetected = true;
    console.log('Detected Conflicts:', this.conflicts);

    if (this.conflicts.length === 0) {
      alert('No conflicts detected! ✓');
    } else {
      alert(`${this.conflicts.length} conflict(s) detected. Check the conflict report below.`);
    }
  }

  // Detect conflicts in the schedule (robust to different property name casing)


  // Build schedule grid for display
  buildScheduleGrid(): void {
    this.scheduleGrid = {};
    this.courses = [];

    // Get unique courses
    const uniqueCourses = [...new Set(this.generatedSchedule.map(s => s.course))];
    this.courses = uniqueCourses.sort();

    // Initialize grid
    this.courses.forEach(course => {
      this.scheduleGrid[course] = {};
      this.timeSlots.forEach(time => {
        this.scheduleGrid[course][time] = null;
      });
    });

    // Assign colors
    this.generateColorMap();

    // Fill grid
    this.generatedSchedule.forEach(item => {
      if (this.scheduleGrid[item.course]) {
        this.scheduleGrid[item.course][item.time] = {
          course: item.course,
          time: item.time,
          subjectId: item.subjectId,
          color: this.getColor(item.dept)
        };
      }
    });
  }

  // Generate color map based on department
  generateColorMap(): void {
    this.colorMap = {
      'SABH': '#FFD966',   // Yellow
      'SICT': '#9BC2E6',   // Blue
      'ARCH': '#C27BA0',   // Pink
      'ENGL': '#A9D18E',   // Green
      'EMED': '#F8CBAD',   // Orange
      'ARTS': '#E2EFDA'    // Light Green
    };
  }

  // Get color for department
  getColor(dept: string): string {
    if (!dept) return '#D9D9D9';
    const deptKey = dept.substring(0, 4).toUpperCase();
    return this.colorMap[deptKey] || '#D9D9D9';
  }


  // Get conflict type badge color
  getConflictBadgeColor(type: string): string {
    const colors: { [key: string]: string } = {
      'Instructor Conflict': '#f56565',
      'Room Conflict': '#ed8936',
      'Student Conflict': '#ecc94b',
      'Capacity Conflict': '#9f7aea'
    };
    return colors[type] || '#718096';
  }

  // Download schedule as CSV
  downloadScheduleCSV(): void {
    if (this.generatedSchedule.length === 0) {
      alert('Generate a schedule first');
      return;
    }

    const headers = ['Code', 'Subject ID', 'Title', 'Course', 'Instructor', 'Day', 'Time', 'Room'];
    const rows = this.generatedSchedule.map(item => [
      item.code,
      item.subjectId,
      item.title,
      item.course,
      item.instructor,
      item.day,
      item.time,
      item.room
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exam_schedule.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  // Download conflicts report as CSV
  downloadConflictsCSV(): void {
    if (this.conflicts.length === 0) {
      alert('No conflicts to download');
      return;
    }

    const headers = ['Conflict Type', 'Details', 'Courses', 'Time Slot', 'Instructor', 'Room'];
    const rows = this.conflicts.map(conflict => [
      conflict.type,
      conflict.details,
      conflict.COURSE.join('; '),
      conflict.timeSlot,
      conflict.INSTRUCTOR || 'N/A',
      conflict.ROOM || 'N/A'
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schedule_conflicts.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }


  // Download sample CSV
  downloadSampleCSV(): void {
    const headers = 'code,version,subjectId,title,course,lec,oe,dept,instructor\n';
    const sampleData = `P35,2018,ICTE 1053,Auditing in a CIS Environment,BSAC - 3,3,10,SABH,AGGABAO MARIE JOYCE
F56,2018,COMP 3053,Web Systems and Technologies,BSIT - 3,3,28,SICT,PASCUAL JEREMIAH
H78,2018,MARK 2023,Marketing Management,BSBA - 4,3,30,SABH,LOPEZ KEVIN
D34,2018,COMP 1013,Introduction to Computing,BSIT - 1,3,25,SICT,MENDOZA KAREN GRACE
E45,2018,COMP 2023,Data Structures and Algorithms,BSIT - 2,3,19,SICT,FERNANDEZ ALLAN`;

    const csv = headers + sampleData;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_exams.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }
  }