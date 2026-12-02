// Helper functions for downloading text/calendar files in the browser

export function downloadOfferLetter(jobTitle, companyName, candidateName) {
  const text = [
    'OFFER LETTER',
    '============',
    `Date: ${new Date().toLocaleDateString()}`,
    '',
    `Dear ${candidateName || 'Candidate'},`,
    '',
    `We are pleased to offer you the position of ${jobTitle || 'Role'} at ${companyName || 'our company'}.`,
    '',
    'Congratulations and welcome to the team!',
    '',
    'Sincerely,',
    companyName || 'Hiring Team',
  ].join('\n');

  triggerDownload(text, 'text/plain', `Offer-Letter-${jobTitle || 'Job'}.txt`);
}

export function downloadInterviewIcs(interview) {
  const title = `Interview: ${interview.applicationId?.jobId?.title || 'HireSphere'}`;
  const dateStr = new Date(interview.date).toISOString().slice(0, 10).replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${title}`,
    `DTSTART;VALUE=DATE:${dateStr}`,
    `DESCRIPTION:Time ${interview.time} - ${interview.meetingLink || interview.interviewType}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\n');

  triggerDownload(ics, 'text/calendar', `interview-round-${interview.round}.ics`);
}

function triggerDownload(content, mimeType, filename) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

