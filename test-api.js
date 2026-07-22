import assert from 'assert';

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 Starting API Verification Tests...');

  try {
    // Test 1: Health check
    console.log('\nTesting GET /health...');
    const healthRes = await fetch('http://localhost:5000/health');
    assert.strictEqual(healthRes.status, 200);
    const healthData = await healthRes.json();
    console.log('✅ Health check passed:', healthData);

    // Test 2: Get all events
    console.log('\nTesting GET /api/events...');
    const eventsRes = await fetch(`${BASE_URL}/events`);
    assert.strictEqual(eventsRes.status, 200);
    const events = await eventsRes.json();
    assert.ok(Array.isArray(events));
    assert.ok(events.length > 0, 'Should return at least one seeded event');
    console.log(`✅ Fetched ${events.length} events successfully.`);

    const targetEvent = events[0];
    console.log(`👉 Selected target event for testing: "${targetEvent.title}" (ID: ${targetEvent.id})`);

    // Test 3: Get single event detail
    console.log(`\nTesting GET /api/events/${targetEvent.id}...`);
    const detailRes = await fetch(`${BASE_URL}/events/${targetEvent.id}`);
    assert.strictEqual(detailRes.status, 200);
    const detail = await detailRes.json();
    assert.strictEqual(detail.id, targetEvent.id);
    console.log('✅ Fetched single event detail.');

    // Test 4: Form Validation Failure (Missing fields)
    console.log('\nTesting POST /api/registrations (Validation Failure - missing fields)...');
    const badRegRes1 = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: targetEvent.id })
    });
    assert.strictEqual(badRegRes1.status, 400);
    const badRegData1 = await badRegRes1.json();
    assert.strictEqual(badRegData1.error, 'Validation failed');
    assert.ok(badRegData1.details.full_name);
    assert.ok(badRegData1.details.email);
    assert.ok(badRegData1.details.phone);
    console.log('✅ Validation correctly caught missing fields:', badRegData1.details);

    // Test 5: Form Validation Failure (Bad email & phone formats)
    console.log('\nTesting POST /api/registrations (Validation Failure - invalid formats)...');
    const badRegRes2 = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: targetEvent.id,
        full_name: 'Al', // Name too short
        email: 'invalid-email',
        phone: '123' // Phone too short
      })
    });
    assert.strictEqual(badRegRes2.status, 400);
    const badRegData2 = await badRegRes2.json();
    assert.strictEqual(badRegData2.error, 'Validation failed');
    console.log('✅ Validation correctly caught bad formatting:', badRegData2.details);

    // Test 6: Successful Registration
    console.log('\nTesting POST /api/registrations (Successful registration)...');
    const testEmail = `tester_${Date.now()}@example.com`;
    const goodRegRes = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: targetEvent.id,
        full_name: 'Testy Tester',
        email: testEmail,
        phone: '+1 555-987-6543',
        college_company: 'Test Corp',
        num_tickets: 1,
        special_requests: 'Gluten free please'
      })
    });
    assert.strictEqual(goodRegRes.status, 201);
    const goodRegData = await goodRegRes.json();
    assert.ok(goodRegData.registration.id);
    const registrationId = goodRegData.registration.id;
    console.log(`✅ Registration successful. Created ticket: ${registrationId}`);

    // Verify seat increment
    const eventAfterRegRes = await fetch(`${BASE_URL}/events/${targetEvent.id}`);
    const eventAfterReg = await eventAfterRegRes.json();
    assert.strictEqual(eventAfterReg.registered_count, targetEvent.registered_count + 1);
    console.log(`✅ Event seat count incremented: ${targetEvent.registered_count} -> ${eventAfterReg.registered_count}`);

    // Test 7: Duplicate Registration Prevention
    console.log('\nTesting POST /api/registrations (Duplicate registration check)...');
    const dupRegRes = await fetch(`${BASE_URL}/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: targetEvent.id,
        full_name: 'Testy Tester',
        email: testEmail,
        phone: '+1 555-987-6543',
        college_company: 'Test Corp',
        num_tickets: 1
      })
    });
    assert.strictEqual(dupRegRes.status, 400);
    const dupRegData = await dupRegRes.json();
    assert.ok(dupRegData.error.includes('already registered'));
    console.log('✅ Duplicate registration correctly blocked:', dupRegData.error);

    // Test 8: User Ticket Lookup by Email
    console.log(`\nTesting GET /api/registrations/lookup?email=${testEmail}...`);
    const lookupRes = await fetch(`${BASE_URL}/registrations/lookup?email=${testEmail}`);
    assert.strictEqual(lookupRes.status, 200);
    const lookupList = await lookupRes.json();
    assert.strictEqual(lookupList.length, 1);
    assert.strictEqual(lookupList[0].id, registrationId);
    console.log('✅ Ticket lookup returned the correct booking.');

    // Test 9: Participant Matrix (Admin View)
    console.log(`\nTesting GET /api/events/${targetEvent.id}/participants...`);
    const matrixRes = await fetch(`${BASE_URL}/events/${targetEvent.id}/participants`);
    assert.strictEqual(matrixRes.status, 200);
    const matrix = await matrixRes.json();
    assert.ok(matrix.some(p => p.email === testEmail.toLowerCase()));
    console.log('✅ Admin participant list includes our registered attendee.');

    // Test 10: Cancel Registration
    console.log(`\nTesting DELETE /api/registrations/${registrationId}...`);
    const cancelRes = await fetch(`${BASE_URL}/registrations/${registrationId}`, {
      method: 'DELETE'
    });
    assert.strictEqual(cancelRes.status, 200);
    console.log('✅ Registration cancelled successfully.');

    // Verify seat decrement
    const eventAfterCancelRes = await fetch(`${BASE_URL}/events/${targetEvent.id}`);
    const eventAfterCancel = await eventAfterCancelRes.json();
    assert.strictEqual(eventAfterCancel.registered_count, targetEvent.registered_count);
    console.log(`✅ Event seat count decremented back to: ${eventAfterCancel.registered_count}`);

    // Test 11: Contact Form Validation Failure
    console.log('\nTesting POST /api/contact (Validation Failure)...');
    const badContactRes = await fetch(`${BASE_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Al', // Name too short
        email: 'invalid-email',
        subject: 'hi', // Subject too short
        message: 'short' // Message too short
      })
    });
    assert.strictEqual(badContactRes.status, 400);
    const badContactData = await badContactRes.json();
    assert.ok(badContactData.error);
    console.log('✅ Contact validation correctly caught invalid fields:', badContactData.error);

    // Test 12: Successful Contact Form Submission
    console.log('\nTesting POST /api/contact (Successful Submission)...');
    const goodContactRes = await fetch(`${BASE_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane.doe@example.com',
        subject: 'General Inquiry about Events',
        message: 'Hello, I have a quick question about organizing a wellness summit. Can you help?'
      })
    });
    assert.strictEqual(goodContactRes.status, 200);
    const goodContactData = await goodContactRes.json();
    assert.strictEqual(goodContactData.success, true);
    assert.ok(goodContactData.message);
    console.log('✅ Contact form submitted successfully.');

    console.log('\n🎉 ALL API VERIFICATION TESTS PASSED SUCCESSFULLY! 🎉\n');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Test execution failed:', error.message);
    if (error.stack) console.error(error.stack);
    process.exit(1);
  }
}

// Add tiny delay to ensure database was initialized if needed
setTimeout(runTests, 1000);
