export async function verifyDocumentApi(payload) {
  const response = await fetch('/api/verify-document', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Verification failed with status ${response.status}`);
  }

  return response.json();
}

export async function sendChatMessageApi(payload) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Chat failed with status ${response.status}`);
  }

  return response.json();
}

export async function explainScholarshipApi(payload) {
  const response = await fetch('/api/explain-scholarship', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Explanation failed with status ${response.status}`);
  }

  return response.json();
}

