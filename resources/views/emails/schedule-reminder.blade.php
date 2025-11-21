<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Schedule Reminder</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            border-bottom: 2px solid #4CAF50;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #4CAF50;
            margin: 0;
            font-size: 24px;
        }
        .schedule-info {
            background-color: #f9f9f9;
            border-left: 4px solid #4CAF50;
            padding: 20px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .schedule-info h2 {
            margin-top: 0;
            color: #333;
            font-size: 20px;
        }
        .info-row {
            margin: 10px 0;
            display: flex;
            align-items: flex-start;
        }
        .info-label {
            font-weight: 600;
            color: #666;
            min-width: 120px;
        }
        .info-value {
            color: #333;
            flex: 1;
        }
        .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
        }
        .badge-active {
            background-color: #4CAF50;
            color: white;
        }
        .badge-recurring {
            background-color: #9C27B0;
            color: white;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 12px;
            color: #999;
            text-align: center;
        }
        .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #4CAF50;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📅 Schedule Reminder</h1>
        </div>

        <p>Hello {{ $schedule->assignedTo->name }},</p>

        <p>This is a reminder that you have a scheduled task coming up:</p>

        <div class="schedule-info">
            <h2>{{ $schedule->title }}</h2>

            @if($schedule->description)
                <p style="margin: 15px 0; color: #666;">{{ $schedule->description }}</p>
            @endif

            <div class="info-row">
                <span class="info-label">Type:</span>
                <span class="info-value">{{ ucfirst(str_replace('_', ' ', $schedule->schedule_type)) }}</span>
            </div>

            <div class="info-row">
                <span class="info-label">Date:</span>
                <span class="info-value">
                    {{ \Carbon\Carbon::parse($schedule->start_date)->format('l, F j, Y') }}
                </span>
            </div>

            @if($schedule->scheduled_time)
                <div class="info-row">
                    <span class="info-label">Time:</span>
                    <span class="info-value">
                        @php
                            $timeParts = explode(':', $schedule->scheduled_time);
                            $hour = (int)$timeParts[0];
                            $minute = $timeParts[1];
                            $ampm = $hour >= 12 ? 'PM' : 'AM';
                            $hour12 = $hour % 12 ?: 12;
                        @endphp
                        {{ sprintf('%d:%s %s', $hour12, $minute, $ampm) }}
                    </span>
                </div>
            @endif

            <div class="info-row">
                <span class="info-label">Frequency:</span>
                <span class="info-value">
                    {{ ucfirst($schedule->frequency) }}
                    @if($schedule->is_recurring)
                        <span class="badge badge-recurring">Recurring</span>
                    @endif
                </span>
            </div>

            <div class="info-row">
                <span class="info-label">Status:</span>
                <span class="info-value">
                    <span class="badge badge-active">{{ ucfirst($schedule->status) }}</span>
                </span>
            </div>

            @if($schedule->end_date)
                <div class="info-row">
                    <span class="info-label">End Date:</span>
                    <span class="info-value">
                        {{ \Carbon\Carbon::parse($schedule->end_date)->format('l, F j, Y') }}
                    </span>
                </div>
            @endif

            @if($schedule->notes)
                <div class="info-row" style="margin-top: 15px;">
                    <span class="info-label">Notes:</span>
                    <span class="info-value" style="white-space: pre-wrap;">{{ $schedule->notes }}</span>
                </div>
            @endif
        </div>

        <p>Please make sure you're prepared for this scheduled task.</p>

        <div class="footer">
            <p>This is an automated reminder from {{ $schedule->farm->name ?? 'Farm Management System' }}.</p>
            <p>You can view and manage your schedules in the system.</p>
        </div>
    </div>
</body>
</html>

