import logging
import smtplib
from email.message import EmailMessage
import httpx
from sqlalchemy.orm import Session
from app.core.config import get_settings
from app.models.engagement import EmailLog

logger = logging.getLogger("phanore.email")
settings = get_settings()


def send_transactional_email(
    db: Session,
    recipient: str,
    subject: str,
    event_type: str,
    html_body: str,
    text_body: str,
    demo_id: str = "lux1",
) -> EmailLog:
    status = "logged"

    if settings.RESEND_API_KEY:
        try:
            resp = httpx.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {settings.RESEND_API_KEY}"},
                json={
                    "from": settings.EMAIL_FROM,
                    "to": [recipient],
                    "subject": subject,
                    "html": html_body,
                    "text": text_body,
                },
                timeout=10.0,
            )
            status = "sent_resend" if resp.status_code in (200, 201) else "failed_resend"
        except Exception as exc:
            logger.warning("Resend delivery failed: %s", exc)
            status = "failed_resend"
    elif settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD:
        try:
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = settings.EMAIL_FROM
            msg["To"] = recipient
            msg.set_content(text_body)
            msg.add_alternative(html_body, subtype="html")
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
            status = "sent_smtp"
        except Exception as exc:
            logger.warning("SMTP delivery failed: %s", exc)
            status = "failed_smtp"

    log = EmailLog(
        demo_id=demo_id,
        recipient=recipient,
        subject=subject,
        event_type=event_type,
        body_preview=text_body[:1000],
        status=status,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
