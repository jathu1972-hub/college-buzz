// Student database for College Buzz
export interface Student {
  batch: string;
  roll_no: string;
  register_no: string;
  student_name: string;
  parent_name: string;
  address: string;
  contact_no: string;
}

export const studentsData: Student[] = [
  {
    batch: "2025",
    roll_no: "25VCM01",
    register_no: "25VCM01",
    student_name: "AGESTO ALWYN D",
    parent_name: "",
    address: "",
    contact_no: "6369454800",
    email: "agestoalwynd@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM02",
    register_no: "25VCM02",
    student_name: "ANDREA BLOSSOM LEWIS",
    parent_name: "",
    address: "",
    contact_no: "9342303067",
    email: "andreablossomlewis@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM03",
    register_no: "25VCM03",
    student_name: "DHARUN B",
    parent_name: "",
    address: "",
    contact_no: "7338993046",
    email: "dharunb@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM04",
    register_no: "25VCM04",
    student_name: "HARIKRISHNAN K",
    parent_name: "",
    address: "",
    contact_no: "8428954093",
    email: "harikrishnank@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM05",
    register_no: "25VCM05",
    student_name: "JATHURSHAN J",
    parent_name: "",
    address: "",
    contact_no: "9629771369",
    email: "jathurshanj@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM06",
    register_no: "25VCM06",
    student_name: "KABILASH D",
    parent_name: "",
    address: "",
    contact_no: "8608617415",
    email: "kabilashd@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM07",
    register_no: "25VCM07",
    student_name: "KAMALEESHWARI S",
    parent_name: "",
    address: "",
    contact_no: "8489417141",
    email: "kamaleeshwaris@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM08",
    register_no: "25VCM08",
    student_name: "KAVIBHARATHI C",
    parent_name: "",
    address: "",
    contact_no: "6374348299",
    email: "kavibharathic@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM09",
    register_no: "25VCM09",
    student_name: "NISHANTHINI S",
    parent_name: "",
    address: "",
    contact_no: "8939688113",
    email: "nishanthinis@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM10",
    register_no: "25VCM10",
    student_name: "PERIYADURAI T",
    parent_name: "",
    address: "",
    contact_no: "7418413973",
    email: "periyadurait@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM11",
    register_no: "25VCM11",
    student_name: "RAKSHANA G",
    parent_name: "",
    address: "",
    contact_no: "7418413973",
    email: "rakshanag@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM12",
    register_no: "25VCM12",
    student_name: "RUDHRAKRITHI C M",
    parent_name: "",
    address: "",
    contact_no: "9361408758",
    email: "rudhrakrithicm@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM13",
    register_no: "25VCM13",
    student_name: "SUGADEV R",
    parent_name: "",
    address: "",
    contact_no: "8925302867",
    email: "sugadevr@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM14",
    register_no: "25VCM14",
    student_name: "THAMESH A P",
    parent_name: "",
    address: "",
    contact_no: "9952035228",
    email: "thameshap@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM15",
    register_no: "25VCM15",
    student_name: "VIGNESH V",
    parent_name: "",
    address: "",
    contact_no: "6381837358",
    email: "vigneshv@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM16",
    register_no: "25VCM16",
    student_name: "VINITH C",
    parent_name: "",
    address: "",
    contact_no: "8122830108",
    email: "vinithc@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM17",
    register_no: "25VCM17",
    student_name: "VISHVA S",
    parent_name: "",
    address: "",
    contact_no: "7812899522",
    email: "vishvas@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM18",
    register_no: "25VCM18",
    student_name: "KAUSHIK",
    parent_name: "",
    address: "",
    contact_no: "8807280411",
    email: "kaushik@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM19",
    register_no: "25VCM19",
    student_name: "CHANDRASHEKHAR",
    parent_name: "",
    address: "",
    contact_no: "6380622629",
    email: "chandrashekhar@avichi.edu"
  },
  {
    batch: "2025",
    roll_no: "25VCM20",
    register_no: "25VCM20",
    student_name: "KIRUTHISH",
    parent_name: "",
    address: "",
    contact_no: "7305540828",
    email: "kiruthish@avichi.edu"
  }
];

// Get department from roll number
export const getDepartmentFromRoll = (rollNo: string): string => {
  if (rollNo.includes('SVCM')) return 'Visual Communication';
  if (rollNo.includes('SVCS')) return 'Computer Science';
  if (rollNo.includes('SVCOM')) return 'Commerce';
  return 'General';
};

// Get community name for student
export const getCommunityName = (rollNo: string, batch: string): string => {
  const dept = getDepartmentFromRoll(rollNo);
  return `${dept} ${batch}`;
};