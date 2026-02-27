from datetime import datetime, timedelta

from app.database.mongo import claims_collection, policies_collection


def seed_policies():
    print("Starting Policy Seeding to MongoDB Atlas...")

    policies = [
        {
            "policyNumber": "MOT12345678",
            "policyType": "motor",
            "holderName": "JOHN SMITH",
            "effectiveDate": datetime(2025, 1, 1),
            "expiryDate": datetime(2026, 12, 31),
            "sumInsured": 500000.0,
            "coverageDetails": {
                "deductible": 5000.0,
                "limits": {"ownDamage": 500000.0, "thirdParty": 1000000.0},
            },
            "status": "ACTIVE",
        },
        {
            "policyNumber": "HEL99887766",
            "policyType": "health",
            "holderName": "ANKIT SHARMA",
            "effectiveDate": datetime(2025, 1, 1),
            "expiryDate": datetime(2026, 12, 31),
            "sumInsured": 1000000.0,
            "coverageDetails": {
                "deductible": 0.0,
                "limits": {"roomRent": 5000.0, "icuLimit": 10000.0, "maternity": 50000.0},
            },
            "status": "ACTIVE",
        },
        {
            "policyNumber": "LIF44556677",
            "policyType": "life",
            "holderName": "ROHAN MEHTA",
            "effectiveDate": datetime(2024, 7, 1),
            "expiryDate": datetime(2027, 6, 30),
            "sumInsured": 2500000.0,
            "coverageDetails": {
                "deductible": 0.0,
                "limits": {"death": 2500000.0, "criticalIllness": 500000.0},
            },
            "status": "ACTIVE",
        },
        {
            "policyNumber": "PRO11223344",
            "policyType": "property",
            "holderName": "MANSI JAGTAP",
            "effectiveDate": datetime(2025, 1, 1),
            "expiryDate": datetime(2026, 12, 31),
            "sumInsured": 2500000.0,
            "coverageDetails": {
                "deductible": 10000.0,
                "limits": {"fire": 2500000.0, "theft": 500000.0},
            },
            "status": "ACTIVE",
        },
    ]

    for policy in policies:
        policies_collection.update_one(
            {"policyNumber": policy["policyNumber"]},
            {"$set": policy},
            upsert=True,
        )

    print(f"Policy seeding completed successfully ({len(policies)} policies).")


def _status_to_node(status: str) -> str:
    mapping = {
        "PENDING_REVIEW": "node2_cross_validation",
        "FLAGGED_FOR_REVIEW": "node4_fraud_detection",
        "ESCALATED_FRAUD_REVIEW": "node4_fraud_detection",
        "REQUESTED_MORE_INFO": "node6_explanation",
        "SENT_FOR_RELEARNING": "node5_predictive",
        "APPROVED": "node7_decision",
        "REJECTED": "node7_decision",
    }
    return mapping.get(status, "node7_decision")


def _display_status(status: str) -> str:
    mapping = {
        "APPROVED": "Auto-Approved",
        "REJECTED": "Rejected",
        "FLAGGED_FOR_REVIEW": "Investigation",
        "ESCALATED_FRAUD_REVIEW": "Investigation",
        "PENDING_REVIEW": "Manual Review",
        "REQUESTED_MORE_INFO": "Manual Review",
        "SENT_FOR_RELEARNING": "Manual Review",
    }
    return mapping.get(status, "Manual Review")


def _indicator_flags(claim_type: str, fraud_score: float, reason: str) -> list[str]:
    reason_l = reason.lower()
    flags: list[str] = []

    if fraud_score >= 0.8:
        flags.extend(["Duplicate Invoice", "Geometry Mismatch"])
    elif fraud_score >= 0.65:
        flags.extend(["Metadata Mismatch", "Police Report Pending"])
    elif fraud_score >= 0.45:
        flags.append("Unanswered Insurer Queries")

    if "waiting period" in reason_l:
        flags.append("Waiting Period Violation")
    if "mismatch" in reason_l:
        flags.append("Policy vs Claim Mismatch")
    if "api" in reason_l or "verified" in reason_l:
        flags.append("Third-Party API Verified")

    if claim_type == "Health":
        flags.append("Hospital API Verified")
    elif claim_type == "Motor":
        flags.append("Vehicle Registry Check")
    elif claim_type == "Life":
        flags.append("Nominee KYC Check")
    else:
        flags.append("Surveyor Validation")

    deduped = []
    for item in flags:
        if item not in deduped:
            deduped.append(item)
    return deduped[:4]


def build_claims() -> list[dict]:
    now = datetime.utcnow()

    def days_ago(days: int) -> datetime:
        return now - timedelta(days=days)

    base_claims = [
        {
            "claim_id": "CLM-H-001",
            "claim_type": "Health",
            "claim_amount": 45000.0,
            "policy_number": "HEL99887766",
            "claimer": {
                "name": "Ankit Sharma",
                "email": "ankit.sharma@example.com",
                "phone": "+91-9876543210",
                "address": "Pune, Maharashtra",
            },
            "status": "APPROVED",
            "decision_reason": "All APIs verified. Policy and hospital documents fully consistent.",
            "fraud_score": 0.12,
            "processing_time_days": 1,
            "ocr_accuracy": 0.98,
            "coverage_prob": 0.95,
        },
        {
            "claim_id": "CLM-M-002",
            "claim_type": "Motor",
            "claim_amount": 120000.0,
            "policy_number": "MOT12345678",
            "claimer": {
                "name": "John Smith",
                "email": "john.smith@example.com",
                "phone": "+91-9988776655",
                "address": "Mumbai, Maharashtra",
            },
            "status": "FLAGGED_FOR_REVIEW",
            "decision_reason": "Mismatched details in FIR vs repair invoice. Duplicate billing traces from registry API.",
            "fraud_score": 0.88,
            "processing_time_days": 4,
            "ocr_accuracy": 0.82,
            "coverage_prob": 0.40,
            "risk_reasoning": "Duplicate billing attempts detected via Vehicle Registry API.",
        },
        {
            "claim_id": "CLM-L-003",
            "claim_type": "Life",
            "claim_amount": 500000.0,
            "policy_number": "LIF44556677",
            "claimer": {
                "name": "Rohan Mehta",
                "email": "rohan.mehta@example.com",
                "phone": "+91-8876543456",
                "address": "Bengaluru, Karnataka",
            },
            "status": "PENDING_REVIEW",
            "decision_reason": "Unanswered insurer queries and incomplete beneficiary affidavit.",
            "fraud_score": 0.45,
            "processing_time_days": 7,
            "ocr_accuracy": 0.75,
            "coverage_prob": 0.60,
        },
        {
            "claim_id": "CLM-H-004",
            "claim_type": "Health",
            "claim_amount": 91000.0,
            "policy_number": "HEL99887766",
            "claimer": {
                "name": "Asha Kulkarni",
                "email": "asha.kulkarni@example.com",
                "phone": "+91-9765432109",
                "address": "Nagpur, Maharashtra",
            },
            "status": "REJECTED",
            "decision_reason": "Waiting period not completed for this treatment code.",
            "fraud_score": 0.12,
            "processing_time_days": 2,
            "ocr_accuracy": 0.85,
            "coverage_prob": 0.22,
        },
    ]

    generated_claimers = [
        ("Mansi Jagtap", "mansi.jagtap@example.com", "Nashik, Maharashtra"),
        ("Vikram Desai", "vikram.desai@example.com", "Ahmedabad, Gujarat"),
        ("Neha Patil", "neha.patil@example.com", "Pune, Maharashtra"),
        ("Rahul Kapoor", "rahul.kapoor@example.com", "Delhi, India"),
        ("Sara Iyer", "sara.iyer@example.com", "Chennai, Tamil Nadu"),
        ("Priya Menon", "priya.menon@example.com", "Kochi, Kerala"),
        ("Kunal Shah", "kunal.shah@example.com", "Surat, Gujarat"),
        ("Meera Nair", "meera.nair@example.com", "Thiruvananthapuram, Kerala"),
        ("Arjun Verma", "arjun.verma@example.com", "Noida, Uttar Pradesh"),
        ("Pooja Singh", "pooja.singh@example.com", "Lucknow, Uttar Pradesh"),
    ]

    status_cycle = [
        "APPROVED",
        "FLAGGED_FOR_REVIEW",
        "PENDING_REVIEW",
        "REQUESTED_MORE_INFO",
        "APPROVED",
        "REJECTED",
        "APPROVED",
        "ESCALATED_FRAUD_REVIEW",
    ]
    type_cycle = ["Health", "Motor", "Life", "Property"]
    policy_by_type = {
        "Health": "HEL99887766",
        "Motor": "MOT12345678",
        "Life": "LIF44556677",
        "Property": "PRO11223344",
    }

    claims: list[dict] = list(base_claims)
    reviewer_assigned = 1  # CLM-M-002 already assigned

    for idx in range(5, 48):
        claim_type = type_cycle[(idx - 1) % len(type_cycle)]
        status = status_cycle[(idx - 1) % len(status_cycle)]

        if reviewer_assigned < 23 and status in {
            "FLAGGED_FOR_REVIEW",
            "PENDING_REVIEW",
            "REQUESTED_MORE_INFO",
            "ESCALATED_FRAUD_REVIEW",
        }:
            assigned_to = f"Reviewer_{(reviewer_assigned % 6) + 1:02d}"
            reviewer_assigned += 1
        else:
            assigned_to = "System (Low Risk)"
            if status in {"FLAGGED_FOR_REVIEW", "ESCALATED_FRAUD_REVIEW"}:
                status = "APPROVED"

        name, email, city = generated_claimers[(idx - 5) % len(generated_claimers)]
        amount = float(30000 + ((idx * 17321) % 520000))

        fraud_score = 0.08 + ((idx * 7) % 85) / 100
        fraud_score = min(fraud_score, 0.95)
        if assigned_to.startswith("Reviewer") and fraud_score < 0.62:
            fraud_score = 0.62 + ((idx * 3) % 30) / 100
        if not assigned_to.startswith("Reviewer") and fraud_score > 0.5:
            fraud_score = 0.18 + ((idx * 2) % 30) / 100

        ocr_accuracy = round(max(0.68, min(0.99, 0.99 - fraud_score * 0.25 + ((idx % 4) * 0.02))), 2)
        coverage_prob = round(max(0.2, min(0.98, 0.93 - fraud_score * 0.55 + ((idx % 5) * 0.03))), 2)

        reason = (
            "Policy and evidence verified with third-party API checks."
            if status == "APPROVED"
            else "Entity mismatch across submitted documents; manual validation required."
        )
        if status == "REJECTED":
            reason = "Policy exclusion applied due to waiting period and claim-condition mismatch."
        if status == "REQUESTED_MORE_INFO":
            reason = "Critical supporting document missing; insurer queries unanswered."

        claim_id = f"CLM-{claim_type[0]}-{idx:03d}"
        processing_days = 1 + (idx % 8)
        created_days = 55 - idx

        flags = _indicator_flags(claim_type, fraud_score, reason)
        risk_reasoning = None
        if assigned_to.startswith("Reviewer"):
            risk_reasoning = (
                "Cross-validation detected policy/claim mismatch and elevated fraud indicators."
                if fraud_score >= 0.75
                else "Moderate confidence gap between OCR entities and policy records."
            )

        settlement = {
            "is_settled": status == "APPROVED" and (idx % 2 == 0),
            "recovery_revenue": int(amount * (0.08 + ((idx % 5) * 0.02))) if status == "APPROVED" else 0,
            "settled_at": days_ago(max(created_days - 2, 0)) if status == "APPROVED" and (idx % 2 == 0) else None,
        }

        claims.append(
            {
                "claim_id": claim_id,
                "claim_type": claim_type,
                "claim_amount": amount,
                "policy_number": policy_by_type[claim_type],
                "claimer": {
                    "name": name,
                    "email": email,
                    "phone": f"+91-9{idx:09d}"[-13:],
                    "address": city,
                },
                "status": status,
                "status_display": _display_status(status),
                "decision_reason": reason,
                "fraud_score": round(fraud_score, 2),
                "risk_score": round(fraud_score, 2),
                "ai_decision": status,
                "assigned_to": assigned_to,
                "risk_reasoning": risk_reasoning,
                "processing_time_days": processing_days,
                "processing_minutes": float(processing_days * 18 + (idx % 7) * 4),
                "current_node": _status_to_node(status),
                "flags": flags,
                "fraud_indicators": flags,
                "api_verification": {
                    "hospital_api": claim_type == "Health",
                    "police_api": claim_type == "Motor",
                    "registry_api": claim_type in {"Motor", "Property"},
                    "success_rate": round(0.88 + ((idx % 10) * 0.01), 2),
                },
                "ai_metrics": {
                    "ocr_accuracy": ocr_accuracy,
                    "fraud_score": int(round(fraud_score * 100)),
                    "coverage_prob": coverage_prob,
                    "recovery_prob": round(max(0.05, min(0.97, coverage_prob - fraud_score * 0.25 + 0.1)), 2),
                },
                "llm_confidence": round(max(0.2, min(0.99, 1.0 - (fraud_score * 0.63))), 4),
                "settlement": settlement,
                "created_at": days_ago(max(created_days, 0)),
                "updated_at": days_ago(max(created_days - 1, 0)),
                "review": (
                    {
                        "reviewer": {
                            "name": assigned_to,
                            "email": f"{assigned_to.lower()}@insure.ai" if assigned_to.startswith("Reviewer") else "system@insure.ai",
                        },
                        "note": risk_reasoning or "Auto-cleared by confidence threshold.",
                        "reviewed_at": days_ago(max(created_days - 1, 0)),
                    }
                    if status in {"APPROVED", "REJECTED", "REQUESTED_MORE_INFO", "SENT_FOR_RELEARNING"}
                    else None
                ),
            }
        )

    # Ensure exactly 47 claims and exactly 23 reviewer-assigned records.
    claims = claims[:47]
    assigned_count = sum(1 for claim in claims if str(claim.get("assigned_to", "")).startswith("Reviewer"))
    if assigned_count < 23:
        for claim in claims:
            if assigned_count >= 23:
                break
            if claim.get("assigned_to") == "System (Low Risk)":
                claim["assigned_to"] = f"Reviewer_{(assigned_count % 6) + 1:02d}"
                claim["status"] = "PENDING_REVIEW"
                claim["status_display"] = _display_status("PENDING_REVIEW")
                claim["risk_reasoning"] = "Assigned for manual verification to satisfy reviewer capacity planning."
                claim["fraud_score"] = max(float(claim.get("fraud_score", 0.0)), 0.62)
                claim["risk_score"] = claim["fraud_score"]
                claim["ai_metrics"]["fraud_score"] = int(round(float(claim["fraud_score"]) * 100))
                claim["current_node"] = _status_to_node("PENDING_REVIEW")
                assigned_count += 1

    return claims


def seed_claims():
    print("Starting Claim Seeding to MongoDB Atlas...")

    claims_collection.delete_many({})
    claims = build_claims()

    claims_collection.insert_many(claims)

    reviewer_assigned = sum(1 for claim in claims if str(claim.get("assigned_to", "")).startswith("Reviewer"))
    print(f"Claim seeding completed successfully. Inserted {len(claims)} claims.")
    print(f"Reviewer-assigned claims: {reviewer_assigned}")


if __name__ == "__main__":
    seed_policies()
    seed_claims()
