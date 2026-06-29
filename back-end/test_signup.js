async function testSignup() {
    try {
        const res = await fetch('http://localhost:5000/api/auth/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: "Test User",
                email: "testuser123@example.com",
                password: "password123",
                user_mode: "student"
            })
        });
        const data = await res.json();
        console.log("Signup Response:", data);
    } catch (e) {
        console.error("Signup Error:", e);
    }
}

testSignup();
