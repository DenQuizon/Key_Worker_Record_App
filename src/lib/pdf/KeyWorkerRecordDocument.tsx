import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import { formatDateUK } from "@/lib/date";
import type { Appointment, MonthlyForm, ServiceUser } from "@/types/database";

type KeyWorkerRecordDocumentProps = {
  serviceUser: ServiceUser;
  form: MonthlyForm;
  appointments: Appointment[];
  periodLabel: string;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingRight: 34,
    paddingBottom: 32,
    paddingLeft: 34,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: "#000000",
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingBottom: 5,
    marginBottom: 8,
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
  },
  section: { borderWidth: 1, borderColor: "#000000", marginBottom: 8 },
  sectionTitle: {
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingVertical: 4,
    paddingHorizontal: 6,
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
  },
  sectionBody: { padding: 6 },
  grid: { flexDirection: "row" },
  cell: { padding: 5, borderRightWidth: 1, borderRightColor: "#000000" },
  lastCell: { padding: 5 },
  borderedRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#000000" },
  label: { fontFamily: "Helvetica-Bold" },
  table: { borderWidth: 1, borderColor: "#000000", marginBottom: 7 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#000000" },
  tableLastRow: { flexDirection: "row" },
  tableHeader: { fontFamily: "Helvetica-Bold", padding: 4 },
  tableCell: { padding: 4, borderRightWidth: 1, borderRightColor: "#000000" },
  tableCellLast: { padding: 4 },
  question: { marginTop: 4, marginBottom: 3, fontFamily: "Helvetica-Bold" },
  answerLine: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", marginBottom: 5 },
  answerText: { marginRight: 8 },
  fill: { borderBottomWidth: 1, borderBottomColor: "#000000", minWidth: 55, paddingBottom: 1 },
  commentFill: { borderBottomWidth: 1, borderBottomColor: "#000000", flexGrow: 1, minWidth: 110, paddingBottom: 1 },
  intro: { fontSize: 8, fontFamily: "Helvetica-Oblique", lineHeight: 1.35, marginBottom: 6 },
  checkRow: { flexDirection: "row", borderTopWidth: 1, borderTopColor: "#000000" },
  checkLabel: { width: "72%", padding: 4 },
  checkAnswer: { width: "28%", padding: 4, borderLeftWidth: 1, borderLeftColor: "#000000" },
  actionTable: { flexDirection: "row", borderTopWidth: 1, borderTopColor: "#000000", marginTop: 5 },
  actionCell: { padding: 4, borderRightWidth: 1, borderRightColor: "#000000", minHeight: 42 },
  freeText: { borderWidth: 1, borderColor: "#000000", padding: 5, minHeight: 40, lineHeight: 1.3 },
  responseBox: { borderWidth: 1, borderColor: "#000000", padding: 5, minHeight: 40, lineHeight: 1.3 },
  moodRow: { flexDirection: "column", gap: 3, marginVertical: 5, fontSize: 9 },
  moodSectionRow: { flexDirection: "row", alignItems: "stretch", gap: 7 },
  moodPrompt: { width: "35%", fontFamily: "Helvetica-Bold", paddingTop: 4 },
  moodResponse: { width: "65%" },
  categoryRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, fontSize: 8, marginBottom: 3 },
  footerSignature: { marginTop: 8, lineHeight: 1.4 },
  footerNote: { fontFamily: "Helvetica-Oblique", fontSize: 8, marginTop: 8 },
});

function check(answer: string, expected: "Yes" | "No") {
  return answer === expected ? "[X]" : "[ ]";
}

function Header() {
  return <View style={styles.header}><Text>Key Worker Records</Text><Text>Alyson Homecare</Text></View>;
}

function FooterNote() {
  return <Text style={styles.footerNote}>*If you need more space to write, please use the provided lined paper and attach to this record.</Text>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text><View style={styles.sectionBody}>{children}</View></View>;
}

function YesNo({ value }: { value: string }) {
  return <Text>{`YES ${check(value, "Yes")}  NO ${check(value, "No")}`}</Text>;
}

const MOOD_OPTIONS: { icon: string; label: string }[] = [
  { icon: "🙂", label: "Happy" },
  { icon: "😞", label: "Sad" },
  { icon: "👍", label: "Thumbs Up" },
  { icon: "👎", label: "Thumbs Down" },
];

function MoodIndicator({ selected }: { selected: string }) {
  return <>
    {MOOD_OPTIONS.map((option) => (
      <Text key={option.icon}>{`${option.label} ${option.icon === selected ? "[X]" : "[ ]"}`}</Text>
    ))}
  </>;
}

function ShoppingQuestion({ label, answer, comments }: { label: string; answer: string; comments: string }) {
  return <View><Text style={styles.question}>{label}</Text><View style={styles.answerLine}><YesNo value={answer} /><Text style={[styles.label, { marginLeft: 10 }]}>COMMENTS</Text><Text style={styles.commentFill}>{comments}</Text></View></View>;
}

export function KeyWorkerRecordDocument({ serviceUser, form, appointments, periodLabel }: KeyWorkerRecordDocumentProps) {
  return <Document title={`Key Worker Record - ${serviceUser.name} - ${periodLabel}`} author="Alyson Homecare">
    <Page size="A4" style={styles.page}>
      <Header />

      <View style={[styles.section, { marginBottom: 8 }]}>
        <View style={styles.borderedRow}>
          <View style={[styles.cell, { width: "50%" }]}><Text><Text style={styles.label}>Service User: </Text>{serviceUser.name}</Text></View>
          <View style={[styles.lastCell, { width: "50%" }]}><Text><Text style={styles.label}>DOB: </Text>{formatDateUK(serviceUser.date_of_birth)}</Text></View>
        </View>
        <View style={styles.grid}>
          <View style={[styles.cell, { width: "50%" }]}><Text><Text style={styles.label}>Key Worker: </Text>{form.key_worker_name}</Text></View>
          <View style={[styles.lastCell, { width: "50%" }]}><Text><Text style={styles.label}>Date and Time of Session: </Text>{form.session_datetime}</Text></View>
        </View>
      </View>

      <Section title="MY HEALTH">
        <View style={styles.table}>
          <View style={styles.tableRow}>
            <Text style={[styles.tableHeader, { width: "34%", borderRightWidth: 1, borderRightColor: "#000000" }]}>Appointment</Text>
            <Text style={[styles.tableHeader, { width: "22%", borderRightWidth: 1, borderRightColor: "#000000" }]}>Last Seen</Text>
            <Text style={[styles.tableHeader, { width: "22%", borderRightWidth: 1, borderRightColor: "#000000" }]}>Next Due</Text>
            <Text style={[styles.tableHeader, { width: "22%" }]}>Booked (Yes / No)</Text>
          </View>
          {appointments.map((appointment, index) => <View key={appointment.id} style={index === appointments.length - 1 ? styles.tableLastRow : styles.tableRow}>
            <Text style={[styles.tableCell, { width: "34%" }]}>{appointment.name}</Text>
            <Text style={[styles.tableCell, { width: "22%" }]}>{formatDateUK(appointment.last_seen)}</Text>
            <Text style={[styles.tableCell, { width: "22%" }]}>{formatDateUK(appointment.next_due)}</Text>
            <Text style={[styles.tableCellLast, { width: "22%" }]}>{appointment.booked}</Text>
          </View>)}
        </View>
        <Text style={styles.question}>What was my last weight and blood pressure (BP) recorded at?</Text>
        <View style={styles.answerLine}><Text style={styles.label}>WEIGHT </Text><Text style={styles.fill}>{form.weight}</Text><Text style={[styles.label, { marginLeft: 10 }]}>BP </Text><Text style={styles.fill}>{form.bp}</Text><Text style={[styles.label, { marginLeft: 10 }]}>COMMENTS </Text><Text style={styles.commentFill}>{form.weight_bp_comments}</Text></View>
        <Text style={styles.question}>Do I have any concerns with my Health, Fitness or Diet?</Text>
        <View style={styles.answerLine}><YesNo value={form.health_concerns} /><Text style={[styles.label, { marginLeft: 10 }]}>COMMENTS </Text><Text style={styles.commentFill}>{form.health_concerns_comments}</Text></View>
        <Text style={styles.question}>Do I need to have my finger and toe nails cut?</Text>
        <View style={styles.answerLine}><YesNo value={form.nails_check} /><Text style={[styles.label, { marginLeft: 10 }]}>DATE CARRIED OUT: </Text><Text style={styles.fill}>{formatDateUK(form.nails_date)}</Text><Text style={[styles.commentFill, { marginLeft: 10 }]}>{form.nails_comments}</Text></View>
        <Text style={styles.question}>Do I need a hair cut?</Text>
        <View style={styles.answerLine}><YesNo value={form.hair_check} /><Text style={[styles.label, { marginLeft: 10 }]}>DATE CARRIED OUT: </Text><Text style={styles.fill}>{formatDateUK(form.hair_date)}</Text><Text style={[styles.commentFill, { marginLeft: 10 }]}>{form.hair_comments}</Text></View>
        <Text style={styles.question}>Are my MAR Sheets accurate and up to date?</Text>
        <View style={styles.answerLine}><YesNo value={form.mar_sheets_check} /><Text style={[styles.label, { marginLeft: 10 }]}>COMMENTS </Text><Text style={styles.commentFill}>{form.mar_sheets_comments}</Text></View>
      </Section>

      <Section title="MY FINANCES">
        <Text style={styles.question}>How much money do I have in my cash box?</Text>
        <View style={styles.answerLine}><Text style={styles.label}>£ </Text><Text style={styles.fill}>{form.finance_cash_box}</Text></View>
        <Text style={styles.question}>Does it need topping up (cash should always be above £30.00)?</Text>
        <View style={styles.answerLine}><YesNo value={form.finance_top_up} /><Text style={{ marginLeft: 10 }}>If YES, how much shall I take out? </Text><Text style={styles.fill}>{form.finance_take_out}</Text></View>
        <Text style={styles.question}>If YES, plan this and enter it in to the diary.</Text>
        <View style={styles.answerLine}><Text>Date and Time: </Text><Text style={styles.fill}>{form.finance_diary_datetime}</Text><Text style={{ marginLeft: 10 }}>Supporting Staff: </Text><Text style={styles.commentFill}>{form.finance_diary_staff}</Text></View>
      </Section>
      <FooterNote />
    </Page>

    <Page size="A4" style={styles.page}>
      <Header />
      <Section title="PERSONAL SHOPPING">
        <ShoppingQuestion label="1) Do I have enough toiletries" answer={form.shop_toiletries} comments={form.shop_toiletries_comments} />
        <ShoppingQuestion label="2) Are all my clothes and shoes in good repair?" answer={form.shop_clothes} comments={form.shop_clothes_comments} />
        <ShoppingQuestion label="3) Do I need to or would I like to buy any personal items?" answer={form.shop_personal_items} comments={form.shop_personal_items_comments} />
      </Section>
      <Section title="UPDATING MY SUPPORT PLANS">
        <Text style={styles.intro}>The answer to the below questions should be YES. Key-workers must do the following: Review all the below records and ensure they are current and correct. Ensure I have been involved in any changes which have been made. Ensure I am in agreement in any changes or that they are at least made in my best interest.</Text>
        <Text style={styles.label}>1. MY CAREDOCS SUPPORT PLAN</Text>
        {[
          ["a. CONTACTS", form.caredocs_contacts], ["b. CARE PLAN", form.caredocs_careplan], ["c. MEDICATION", form.caredocs_meds], ["d. BODY MAP", form.caredocs_bodymap], ["e. CHARTS", form.caredocs_charts],
        ].map(([label, value]) => <View key={label} style={styles.checkRow}><Text style={styles.checkLabel}>{label}</Text><View style={styles.checkAnswer}><YesNo value={value} /></View></View>)}
        <View style={styles.checkRow}><Text style={styles.checkLabel}>2. MY HEALTH ACTION PLANFILE</Text><View style={styles.checkAnswer}><YesNo value={form.caredocs_health_action_plan} /></View></View>
        <View style={styles.actionTable}>
          <View style={[styles.actionCell, { width: "60%" }]}><Text style={styles.label}>If &quot;NO&quot; to any of the above what actions are required?</Text><Text>{form.support_plan_actions}</Text></View>
          <View style={[styles.actionCell, { width: "20%" }]}><Text style={styles.label}>Date Completed</Text><Text>{formatDateUK(form.support_plan_actions_date)}</Text></View>
          <View style={[styles.actionCell, { width: "20%", borderRightWidth: 0 }]}><Text style={styles.label}>Signed</Text><Text>{form.support_plan_actions_signed}</Text></View>
        </View>
      </Section>
      <Section title="MONTHLY COMMUNICATION WITH FAMILY/NOK">
        <View style={styles.answerLine}><Text style={styles.label}>Monthly phone call to my family / NOK made? </Text><YesNo value={form.family_comm_made} /></View>
        <View style={styles.answerLine}><Text style={styles.label}>If YES enter DATE AND TIME: </Text><Text style={styles.commentFill}>{form.family_comm_datetime}</Text></View>
        <View style={styles.answerLine}><Text style={styles.label}>IF NO... PLEASE STATE REASON: </Text><Text style={styles.commentFill}>{form.family_comm_reason}</Text></View>
        <View style={styles.answerLine}><Text style={styles.label}>ISSUES/CONCERNS/ACTIONS: </Text><Text style={styles.commentFill}>{form.family_comm_issues}</Text></View>
      </Section>
      <Section title="GOALS FOR THIS MONTH">
        <Text style={styles.question}>Identify a GOAL or TARGET or ACHIEVEMENT to work towards or accomplish this month:</Text>
        <Text style={styles.label}>What is it?</Text><View style={styles.freeText}><Text>{form.current_goal}</Text></View>
        <Text style={[styles.question, { marginTop: 7 }]}>Was last months Goal, Target or Achievement accomplished? If not, why not / progress?</Text>
        <View style={styles.freeText}><Text>{form.last_goal_progress}</Text></View>
      </Section>
      <FooterNote />
    </Page>

    <Page size="A4" style={styles.page}>
      <Header />
      <Section title="HOW ARE YOU FEELING?">
        <View style={styles.moodSectionRow}>
          <View style={styles.moodPrompt}><View style={styles.moodRow}><MoodIndicator selected={form.feeling_icon_selected} /></View></View>
          <View style={styles.moodResponse}><Text style={styles.label}>Record Response Here:</Text><View style={styles.responseBox}><Text>{form.feeling_response}</Text></View></View>
        </View>
      </Section>
      <Section title="ARE YOU HAPPY WITH YOUR CARE AND SUPPORT?">
        <View style={styles.categoryRow}><Text>Mobility &amp; Moving</Text><Text>Medication</Text><Text>Bathing &amp; Personal Care</Text><Text>Tablets</Text><Text>Meals</Text></View>
        <View style={styles.moodSectionRow}>
          <View style={styles.moodPrompt}><View style={styles.moodRow}><MoodIndicator selected={form.care_icon_selected} /></View></View>
          <View style={styles.moodResponse}><Text style={styles.label}>Record Response Here:</Text><View style={styles.responseBox}><Text>{form.happy_response}</Text></View></View>
        </View>
      </Section>
      <Section title="ANY OTHER ACTIONS / NOTES:">
        <View style={[styles.freeText, { minHeight: 250 }]}><Text>{form.other_notes}</Text></View>
      </Section>
      <View style={styles.footerSignature}>
        <Text>Service User _____________________   Key Worker _____________________</Text>
        <Text>Date _____________</Text>
        <Text>If session carried out over a few dates, enter them here</Text>
        <Text>__________________________________________________ {form.session_multi_dates}</Text>
      </View>
      <FooterNote />
    </Page>
  </Document>;
}
