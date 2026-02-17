
export async function sendEmail(to: string, subject: string, body: string) {
    console.log("---------------------------------------------------");
    console.log(`[MOCK EMAIL SERVICE] Sending email to: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:`);
    console.log(body);
    console.log("---------------------------------------------------");
    return true;
}
