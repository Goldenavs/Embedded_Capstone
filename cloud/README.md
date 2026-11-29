# Cloud & Backend Architecture (AWS IoT Core & Supabase)

Backend infrastructure connecting the ESP32 Thing, the React companion app, and the persistent PostgreSQL audit log.

---

## Group AWS IoT Core Setup Checklist

Create these resources in your **group's** AWS account:

- **AWS Region:** `<YOUR_AWS_REGION>` (e.g. `ap-southeast-1` or `us-west-2`)
- **IoT Endpoint:** `<YOUR_IOT_ENDPOINT>` (from AWS IoT Core -> Settings -> Device data endpoint)
- **IoT Thing Name:** `<YOUR_THING_NAME>`
- **Device Certificate:** Download the Thing's certificate, private key, and Amazon Root CA 1 for `firmware/include/secrets.h`
- **IoT Policy Name:** `<YOUR_IOT_POLICY_NAME>` (allow `iot:Connect`, `iot:Subscribe`, `iot:Publish`, `iot:Receive` on `devices/<YOUR_THING_NAME>/*`)
- **IoT Rule Name:** `<YOUR_IOT_RULE_NAME>`

---

## Step 1: Supabase Database & AWS IoT Rule Configuration

> **Important:** Ensure there are no legacy SQL rules echoing incoming telemetry back to the command topic to prevent command loops.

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

### 1.2 AWS IoT Rule SQL (`<YOUR_IOT_RULE_NAME>`)

```sql
SELECT lockState AS lock_state,
       doorState AS door_state,
       alarmActive AS alarm_active,
       triggerSource AS trigger_source
FROM 'devices/<YOUR_THING_NAME>/data'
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
        "arn:aws:iot:<YOUR_AWS_REGION>:*:client/<cognito-id>",
        "arn:aws:iot:<YOUR_AWS_REGION>:*:topic/devices/<YOUR_THING_NAME>/*",
        "arn:aws:iot:<YOUR_AWS_REGION>:*:topicfilter/devices/<YOUR_THING_NAME>/*"
      ]
    }
  ]
}
```
