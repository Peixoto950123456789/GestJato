import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-drive',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Google Drive not connected');
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableGoogleDriveClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.drive({ version: 'v3', auth: oauth2Client });
}

export async function uploadPhotoToDrive(photoBuffer: Buffer, filename: string, mimeType: string): Promise<string> {
  const drive = await getUncachableGoogleDriveClient();
  
  const fileMetadata = {
    name: filename,
    parents: ['1BxiMIrJw4P7A-wgTdVJt8DUZR5Tt1Jt5'], // Folder ID para fotos do lava rápido
  };
  
  const media = {
    mimeType: mimeType,
    body: photoBuffer,
  };
  
  const response = await drive.files.create({
    requestBody: fileMetadata,
    media: media,
    fields: 'id',
  });
  
  return response.data.id!;
}

export async function createBackupFile(data: any): Promise<string> {
  const drive = await getUncachableGoogleDriveClient();
  
  const today = new Date().toISOString().split('T')[0];
  const filename = `lava-rapido-backup-${today}.json`;
  
  const fileMetadata = {
    name: filename,
  };
  
  const media = {
    mimeType: 'application/json',
    body: JSON.stringify(data, null, 2),
  };
  
  const response = await drive.files.create({
    requestBody: fileMetadata,
    media: media,
    fields: 'id',
  });
  
  return response.data.id!;
}
