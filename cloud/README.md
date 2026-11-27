# Cloud & Backend Architecture (AWS IoT Core & Supabase)

Backend infrastructure connecting the ESP32 Thing, the React companion app, and the persistent PostgreSQL audit log.

---

## Preserved AWS IoT Core Resource Inventory

- **AWS Region:** `us-west-2`
- **IoT Endpoint:** `a1vzvyrus3qan7-ats.iot.us-west-2.amazonaws.com`
- **IoT Thing Name:** `BEC039-Capstone-Thing-Nave`
- **Certificate ID:** `cd7bc83b10164422c85625d20dbd880b6f7cc754fe82573db7825aca2b07f911`
- **IoT Policy Name:** `BEC039-Capstone-Policy-Nave`
- **IoT Rule Name:** `BEC039_Capstone_Rule01_Nave`

---

## Step 1: Supabase Database & AWS IoT Rule Configuration

> **Important:** Disable any legacy SQL rules echoing incoming payload topic structures back to the command topic to prevent command loops.

### 1.1 Create `public.door_logs` Table (Supabase SQL Editor)

```sql
CREATE TABLE public.door_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    lock_state TEXT NOT NULL,
    door_state TEXT NOT NULL,
    alarm_active BOOLEAN NOT NULL,
    trigger_source TEXT NOT NULL
);
```

### 1.2 AWS IoT Rule SQL (`BEC039_Capstone_Rule01_Nave`)

```sql
SELECT lockState AS lock_state,
       doorState AS door_state,
       alarmActive AS alarm_active,
       triggerSource AS trigger_source
FROM 'devices/BEC039-Capstone-Thing-Nave/data'
```

### 1.3 HTTPS Rule Action

Configure an HTTPS Rule Action pointing to your Supabase REST Endpoint:
- **Endpoint:** `https://<PROJECT_ID>.supabase.co/rest/v1/door_logs`
- **Headers:**
  - `apikey: <ANON_KEY>`
  - `Authorization: Bearer <ANON_KEY>`

---

## Step 2: AWS Cognito Identity Pool for WebSockets

Set up an AWS Cognito Identity Pool allowing **Unauthenticated Identities** so the React web app can communicate over MQTT WebSockets without embedding long-lived IAM access keys. Attach the following IAM policy to the unauthenticated role:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "iot:Connect",
        "iot:Subscribe",
        "iot:Publish",
        "iot:Receive"
      ],
      "Resource": [
        "arn:aws:iot:us-west-2:*:client/<cognito-id>",
        "arn:aws:iot:us-west-2:*:topic/devices/BEC039-Capstone-Thing-Nave/*",
        "arn:aws:iot:us-west-2:*:topicfilter/devices/BEC039-Capstone-Thing-Nave/*"
      ]
    }
  ]
}
```
