async function testForgotPassword() {
    try {
        const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: "campusspend@gmail.com"
            })
        });
        const text = await res.text();
        console.log("Status:", res.status);
        console.log("Response text:", text);
    } catch (e) {
        console.error("Test Error:", e);
    }
}
testForgotPassword();
