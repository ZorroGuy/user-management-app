<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Insurance Consent Form</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; padding: 0; color: #000; }
    .container { width: 100%; max-width: 190mm; margin: 0 auto; }
    .title { text-align: center; font-weight: bold; font-size: 16px; padding: 10px; }
    .address { line-height: 1.4; }
    table { width: 100%; margin-top: 10px; border-collapse: collapse; table-layout: fixed; }
    table td, table th { border: 1px solid #000; padding: 4px; vertical-align: top; word-wrap: break-word; overflow-wrap: break-word; }
    th { background: #f2f2f2; text-align: center; font-size: 10px; }
    .ins-table td { font-size: 10px; }
    .sel { white-space: nowrap; }
    .sel input { width: 10px; height: 10px; margin: 0 2px 0 0; vertical-align: middle; }
    .sel span { margin-right: 6px; vertical-align: middle; }
    .section { line-height: 1.5; text-align: justify; }
    @page { size: A4; margin: 10mm; }
    .sign-block { page-break-inside: avoid; }
    .sign-table { margin-top: 8px; }
    .sign-table td { width: 50%; font-size: 12px; padding: 4px 6px; vertical-align: top; }
    .sign-table .sh td { height: 24px; font-weight: bold; }
    .sign-table .sn td { height: 38px; }
    .sign-table .fx { height: 30px; overflow: hidden; line-height: 15px; }
    .sign-table .ss td { height: 44px; }
    .small-text { font-size: 10px; }
    .consent-section { font-size: 12px; line-height: 1.35; }
    .consent-section p { margin: 4px 0; text-align: justify; }
    .consent-section h4 { margin: 10px 0 6px; font-size: 13px; }
    .premium-consent input[type="checkbox"] { width: 10px; height: 10px; margin: 0 4px 0 0; vertical-align: middle; }
    .premium-consent { text-align: justify; }
    .line { display: inline-block; border-bottom: 1px solid #000; min-width: 120px; text-align: center; }
  </style>
</head>

<body>
  <div class="container">

    <div class="title">CONSENT FOR OPTIONAL INSURANCE PRODUCT(S)</div>

    <div class="address">
      <strong>To</strong><br>
      CHOLAMANDALAM INVESTMENT AND FINANCE COMPANY LIMITED ("CIFCL"),<br>
      Chola Crest, C 54&amp; 55, Super B-4, Thiru Vi Ka Industrial Estate,
      Guindy, Chennai - 600032.
    </div>

    <table>
      <tr>
        <td width="25%"><b>Date</b></td>
        <td width="25%">{{date}}</td>
        <td width="25%"><b>Applicant Name</b></td>
        <td width="25%">{{applicant_name}}</td>
      </tr>
      <tr>
        <td><b>Co-Applicant Name</b></td>
        <td>{{co_applicant_names}}</td>
        <td><b>Loan Application / Agreement No.</b></td>
        <td>{{loan_application_number}}</td>
      </tr>
    </table>

    <div class="section small-text">
      <b>NOTE:</b> <i>Each insurance product listed below is optional and is not a
        condition for sanction, disbursement or pricing of the loan. Each product is
        underwritten and issued by the respective insurer. CIFCL acts only as a
        Corporate Agent / facilitator, as applicable, and does not underwrite the
        insurance risk. Where insurance of the financed asset (e.g., motor insurance)
        is required under the loan terms, I/we are free to obtain it from any insurer
        of my/our choice and submit proof of the same to CIFCL.</i>
    </div>

    <div class="section">
      I/We confirm that I/we received the separate product-specific Key Features
      and Terms and Conditions sheet for each insurance product offered to me/us.<br>
      I/We have read, or the same has been explained to me/us by CIFCL's
      employee/representative in my/our preferred/vernacular language, and I/we
      have understood the key features, benefits, coverage, free-look period,
      premium and applicable charges, material exclusions and risks, policy period,
      waiting or lock-in conditions, cancellation/exit terms, claim procedure and
      other material terms of each product selected below. I/We had the opportunity
      to ask questions and obtain clarifications.<br>
      I/We voluntarily select only the insurance product(s) marked <b>"YES"</b> below.
      Any product not marked as "YES" by the respective applicant/co-applicant shall
      be treated as not opted:
    </div>

    <table class="ins-table">
      <colgroup>
        <col style="width:24%">
        <col style="width:16%">
        <col style="width:11%">
        <col style="width:13%">
        <col style="width:18%">
        <col style="width:18%">
      </colgroup>
      <thead>
        <tr>
          <th>Name of Insurer</th>
          <th>Insurance Product</th>
          <th>Coverage Period</th>
          <th>Premium Incl. Taxes (Rs.)</th>
          <th>Applicant Selection</th>
          <th>Co-Applicant Selection</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>HDFC Life Insurance Company Ltd</td>
          <td>Life Insurance</td>
          <td></td>
          <td></td>
          <td class="sel"><input type="checkbox" {{hdfc_app_no}}><span>NO</span><input type="checkbox" {{hdfc_app_yes}}><span>YES</span></td>
          <td class="sel"><input type="checkbox" {{hdfc_coapp_no}}><span>NO</span><input type="checkbox" {{hdfc_coapp_yes}}><span>YES</span></td>
        </tr>
        <tr>
          <td>Cholamandalam MS General Insurance Co. Ltd</td>
          <td>Personal Accident Cover</td>
          <td></td>
          <td></td>
          <td class="sel"><input type="checkbox" {{chola_app_no}}><span>NO</span><input type="checkbox" {{chola_app_yes}}><span>YES</span></td>
          <td class="sel"><input type="checkbox" {{chola_coapp_no}}><span>NO</span><input type="checkbox" {{chola_coapp_yes}}><span>YES</span></td>
        </tr>
        <tr>
          <td>Bajaj General Insurance Company Ltd</td>
          <td>Personal Accident Cover</td>
          <td></td>
          <td></td>
          <td class="sel"><input type="checkbox" {{bajajgen_app_no}}><span>NO</span><input type="checkbox" {{bajajgen_app_yes}}><span>YES</span></td>
          <td class="sel"><input type="checkbox" {{bajajgen_coapp_no}}><span>NO</span><input type="checkbox" {{bajajgen_coapp_yes}}><span>YES</span></td>
        </tr>
        <tr>
          <td>Bajaj Life Insurance Company Ltd</td>
          <td>Life Insurance</td>
          <td></td>
          <td></td>
          <td class="sel"><input type="checkbox" {{bajajlife_app_no}}><span>NO</span><input type="checkbox" {{bajajlife_app_yes}}><span>YES</span></td>
          <td class="sel"><input type="checkbox" {{bajajlife_coapp_no}}><span>NO</span><input type="checkbox" {{bajajlife_coapp_yes}}><span>YES</span></td>
        </tr>
        <tr>
          <td>Other: {{other_insurer_name}}</td>
          <td>{{other_product}}</td>
          <td></td>
          <td></td>
          <td class="sel"><input type="checkbox" {{other_app_no}}><span>NO</span><input type="checkbox" {{other_app_yes}}><span>YES</span></td>
          <td class="sel"><input type="checkbox" {{other_coapp_no}}><span>NO</span><input type="checkbox" {{other_coapp_yes}}><span>YES</span></td>
        </tr>
        <tr>
          <td colspan="3" style="text-align:right;"><b>Total (Rs)</b></td>
          <td><b>{{total_premium}}</b></td>
          <td colspan="2"></td>
        </tr>
      </tbody>
    </table>

    <div class="consent-section">
      <p>
        I/We, on my/our own volition, opt for only the insurance product(s)
        marked <strong>"YES"</strong> above, after considering their merits,
        suitability and appropriateness for my/our requirements. I/We confirm
        that no product has been made compulsory or bundled with the loan.
        I/We also confirm that the information and documents required for
        applicable KYC and AML compliance have been/will be provided as
        required by the insurer and applicable law.
      </p>
      <p>
        For each product marked <strong>"YES"</strong>, I/we authorise CIFCL
        to forward the relevant proposal and required information to the
        respective insurer for processing. I/We understand that issuance of
        the policy and settlement of any claim are subject to the insurer's
        decision and the applicable policy terms.
      </p>
      <p>
        I/We am/are aware that mere consent/signing the proposal form does
        not guarantee issuance of the insurance policy/ies opted herein.
        If any proposal is not accepted or the corresponding policy is not
        issued by the insurer(s), the premium refunded by the insurer(s),
        where financed under the loan, shall be adjusted by CIFCL against
        the amounts payable under the aforesaid loan account and the same
        shall be intimated to me/us.
      </p>
      <p>
        I/We agree and understand that in the event of any claim under a
        group policy in which CIFCL is the master policyholder/beneficiary
        (excluding hospital cash &amp; critical illness), the claim amount will
        be paid directly to CIFCL and appropriated towards the amounts
        outstanding under the finance facility, and the balance, if any,
        shall be paid to me/us or my/our nominee/legal heir(s), as applicable.
        On realisation of the entire amounts payable under the finance
        facility, CIFCL will release the no due certificate and security
        related documents, if any.
      </p>

      <h4>Consent for financing/payment of premium (As applicable):</h4>
      <div class="premium-consent">
        <span>
          <input type="checkbox" {{premium_consent_checked}}> I/We expressly authorise CIFCL to pay the total premium of
          Rs. <span class="line">{{total_premium}}</span>
          (including tax as stated in the table above) for only the
          insurance product(s) marked <strong>"YES"</strong> above to the
          respective insurer(s) on my/our behalf and to include/debit such
          amount from the sanctioned loan facility. I/We understand that,
          where a premium forms part of the loan, applicable interest and
          charges may be payable on that amount in accordance with the
          loan documents.
        </span>
      </div>

      <p>
        I/We understand that CIFCL will send me/us an acknowledgement of
        this application with a contact number for queries and, upon issuance,
        a copy of the policy/certificate of insurance and its Terms and
        Conditions. I/We may cancel any policy within the free-look period
        as per its terms and conditions and receive a refund, subject to
        applicable insurer rules and deductions. I/We may raise any query or
        complaint, including on mis-selling, through CIFCL's customer
        care/grievance redressal mechanism.
      </p>
    </div>

    <div class="sign-block">
      <table class="sign-table">
        <tr class="sh">
          <td>Applicant signature / thumb impression</td>
          <td>Co-Applicant signature / thumb impression</td>
        </tr>
        <tr class="sn">
          <td><div class="fx">Name: {{applicant_name}}{{#if page-settings.show_footer}} (For {{For_Applicant_Value}}){{/if}}</div></td>
          <td><div class="fx">Name: {{co_applicant1_name}}</div></td>
        </tr>
        <tr class="ss">
          <td>Signature:</td>
          <td>Signature:</td>
        </tr>
      </table>
      {{#if co_applicant2_name}}
      <table class="sign-table">
        <tr class="sh">
          <td>Co-Applicant 2 signature / thumb impression</td>
          <td>{{#if co_applicant3_name}}Co-Applicant 3 signature / thumb impression{{/if}}</td>
        </tr>
        <tr class="sn">
          <td><div class="fx">Name: {{co_applicant2_name}}</div></td>
          <td><div class="fx">{{#if co_applicant3_name}}Name: {{co_applicant3_name}}{{/if}}</div></td>
        </tr>
        <tr class="ss">
          <td>Signature:</td>
          <td>{{#if co_applicant3_name}}Signature:{{/if}}</td>
        </tr>
      </table>
      {{/if}}
      {{#if co_applicant4_name}}
      <table class="sign-table">
        <tr class="sh">
          <td>Co-Applicant 4 signature / thumb impression</td>
          <td>{{#if co_applicant5_name}}Co-Applicant 5 signature / thumb impression{{/if}}</td>
        </tr>
        <tr class="sn">
          <td><div class="fx">Name: {{co_applicant4_name}}</div></td>
          <td><div class="fx">{{#if co_applicant5_name}}Name: {{co_applicant5_name}}{{/if}}</div></td>
        </tr>
        <tr class="ss">
          <td>Signature:</td>
          <td>{{#if co_applicant5_name}}Signature:{{/if}}</td>
        </tr>
      </table>
      {{/if}}
    </div>

  </div>
</body>

</html>

{
 "0": {"2": [{"llx": 90,  "lly": 735, "urx": 218, "ury": 762}]},
 "1": {"2": [{"llx": 358, "lly": 735, "urx": 486, "ury": 762}]},
 "2": {"2": [{"llx": 90,  "lly": 648, "urx": 218, "ury": 675}]},
 "3": {"2": [{"llx": 358, "lly": 648, "urx": 486, "ury": 675}]},
 "4": {"2": [{"llx": 90,  "lly": 561, "urx": 218, "ury": 588}]},
 "5": {"2": [{"llx": 358, "lly": 561, "urx": 486, "ury": 588}]}
}