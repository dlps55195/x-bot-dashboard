import { NextResponse } from 'next/server';

export async function POST() {
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const REPO_OWNER = "YOUR_GITHUB_USERNAME"; // <-- Change this!
  const REPO_NAME = "x-bot-worker"; // <-- Change this if different

  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/dispatches`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event_type: 'start_bot', // This matches the 'on: repository_dispatch' in your YAML
        }),
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json({ error: errorText }, { status: res.status });
    }

    return NextResponse.json({ message: 'Worker triggered successfully!' });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to trigger worker' }, { status: 500 });
  }
}