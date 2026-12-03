/////////////////////curret templet okay for the insidure okay 

<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Insurance Letter</title>
  <style>
    body {
      font-size: 14px;
      line-height: 24px;
      letter-spacing: 0.3px;
      margin: 0 2cm;
    }

    div {
      display: block;
      border: 0px solid red;
    }

    td,
    th {
      width: 50%;
      border: 0px solid green;
      vertical-align: top;
    }

    .noc_hold_for_vf_repayment_surrogate_main_container {
      width: 100%;
    }

    .noc_hold_for_vf_repayment_surrogate_csel_each_parent_row {
      width: 100%;
      clear: both;
    }

    .noc_hold_for_vf_repayment_surrogate_main_container_min_height {
      min-height: 1475px;
    }

    .insurance_letter_csel_each_parent_row div table td {
      line-height: 1.2rem;
    }

    @media print {
      .page-break {
        page-break-after: always;
      }
    }
  </style>
</head>

<body
  style="font-family: Calibri, sans-serif; letter-spacing: 0.3px; text-align: justify; color: #000000; page-break-after: always; -webkit-print-color-adjust: exact;">
  <div
    class="noc_hold_for_vf_repayment_surrogate_main_container noc_hold_for_vf_repayment_surrogate_main_container_min_height">
    <div class="noc_hold_for_vf_repayment_surrogate_csel_each_parent_row">
      <div style="
            font-size: 15px;
            text-align: center;
            font-weight: 600;  padding-bottom: 20px;">Insurance Letter
      </div>
      <div class="noc_hold_for_vf_repayment_surrogate_csel_each_parent_row">
        <span style="float:right; text-align:right">
          <div><b>Date:</b> {{date}}</div>
        </span>
      </div>
      <div class="noc_hold_for_vf_repayment_surrogate_csel_each_parent_row">
        <div>From:</div>
        <div style="padding: 0px 5px">
          <table style="width: 100%; text-align: left; border:0px solid black;">
            <tr>
              <td>
                {{#if applicant_name}}
                  <p style="font-weight:bold;margin:0px; padding:0px;">
                    {{applicant_name}}
                    ({{insurer1_type}})</p>
                {{/if}}
                {{#if co_applicant1_name}}
                  <p style="font-weight:bold;margin:0px; padding:0px;">
                    {{co_applicant1_name}}
                    ({{insurer2_type}})</p>
                {{/if}}
                {{#if co_applicant2_name}}
                  <p style="font-weight:bold;margin:0px; padding:0px;">
                    {{co_applicant2_name}}
                    ({{insurer3_type}})</p>
                {{/if}}
                {{#if co_applicant3_name}}
                  <p style="font-weight:bold;margin:0px; padding:0px;">
                    {{co_applicant3_name}}
                    ({{insurer4_type}})</p>
                {{/if}}
                {{#if co_applicant4_name}}
                  <p style="font-weight:bold;margin:0px; padding:0px;">
                    {{co_applicant4_name}}
                    ({{insurer5_type}})</p>
                {{/if}}
                {{#if co_applicant5_name}}
                  <p style="font-weight:bold;margin:0px; padding:0px;">
                    {{co_applicant5_name}}
                    ({{insurer6_type}})</p>
                {{/if}}
              </td>
            </tr>
          </table>
        </div>
      </div>
      <div class="noc_hold_for_vf_repayment_surrogate_csel_each_parent_row">
        <div style="padding-top: 10px;">To:</div>
        <div style="padding: 0px 5px">
          <table
            style="width: 100%; line-height: 1.5em; text-align: left; border:0px solid black;">
            <tr>
              <td>
                <span style="font-weight:bold;">
                  Cholamandalam Investment and Finance Company Limited, <br />
                </span>
                <span>
                  Chola Crest, C54 & C55 & Super B-4, <br />
                  Thiru Vi Ka Industrial Estate, Guindy, Chennai - 600032.
                </span>
              </td>
            </tr>
          </table>
        </div>
      </div>
      <div class="noc_hold_for_vf_repayment_surrogate_csel_each_parent_row">
        <div>
          <p><b>Dear Sir,</b></p>
        </div>
        <div>
          <p><b>Sub: Availing of insurance facility</b></p>
        </div>
        <div><b>Ref: </b>Loan Application No: {{loan_application_number}}</div>
        <div>
          <p>I/We have entered into an agreement with you/accepted terms for
            availing a finance facility. I/We
            hereby authorize you to deduct from the sanctioned facility
            amount/undertake to pay the
            insurance premium for the below insurance products :</p>
          <table
            style="width: 100%; text-align: left;border: 1px solid black;border-collapse: collapse"
            cellpadding="5">
            <tr style="background-color: #001f5f; color: white">
              <td
                style="width:35%;border: 1px solid #000; border-right-color: #fff">
                Name of Insurer</td>
              <td
                style="width:25%;border: 1px solid #000;border-right-color: #fff">
                Insurance Facility
              </td>
              <td
                style="width:10%;border: 1px solid #000;border-right-color: #fff">
                Applicant</td>
              <td style="width:30%;border: 1px solid #000;">Co-applicant</td>
            </tr>
            <tr>
              <td style="width:35%;border: 1px solid #000;">{{insurer1_name}}
              </td>
              <td style="width:25%;border: 1px solid #000;">
                {{insurer1_facility}}</td>
              <td style="width:10%;border: 1px solid #000;"><input
                  type='checkbox' {{insurer1_applicant}} /><label
                  style="position:relative; top:-3px">Yes</label></td>
              <td style="width:30%;border: 1px solid #000;"><input
                  type='checkbox' {{insurer1_coapplicant}} /><label
                  style="position:relative; top:-3px">Yes,<b>{{insurer1_co_applicant_names}}</label></b>
              </td>
            </tr>
            <tr>
              <td style="width:35%;border: 1px solid #000;">{{insurer2_name}}
              </td>
              <td style="width:25%;border: 1px solid #000;">
                {{insurer2_facility}}</td>
              <td style="width:10%;border: 1px solid #000;"><input
                  type='checkbox' {{insurer2_applicant}} /><label
                  style="position:relative; top:-3px">Yes</td>
              <td style="width:30%;border: 1px solid #000;"><input
                  type='checkbox' {{insurer2_coapplicant}} /><label
                  style="position:relative; top:-2.5px">Yes,<b>{{insurer2_co_applicant_names}}</label></b>
              </td>
            </tr>
          </table>
          <p>As opted above, I/we request you to submit the insurance proposal
            with the respective insurer/s.
            I/We also request you to pay the insurance premium/s and such other
            amounts directly to the
            insurer/s on my/our behalf. </p>
          <p>I/We am/are aware that mere consent/signing the proposal form does
            not guarantee the insurance
            cover/s opted herein. In the event of rejection of my/our insurance
            proposal by the insurer for
            whatsoever reasons, or for the losses if any suffered by me/us, I/we
            shall not hold you
            responsible for the same under any circumstances. On such rejection
            of insurance proposal, you
            may adjust the aforesaid premium amount against the amounts payable
            under the aforesaid loan
            account.</p>
          <p>I/We, of my/our own volition, have opted for the said insurance cover(s) based on my/our independent assessment of their merit and suitability. I/We confirm that I/we have not relied upon, nor been influenced by, any suggestion or advice from you or any of your employees. I/We further confirm that I/we have received/accessed the relevant product literature and brochures, and have read and understood them for a better understanding of the key features, terms, and benefits of the insurance product(s) prior to selecting the same. I/We am/are fully aware of the provisions relating to Know Your Customer (KYC) and Anti-Money Laundering (AML) norms and confirm that I/we have complied with all such requirements.</p>
          <p>I/We hereby agree that this letter will form the basis of contract
            between me/us and the
            insurer/s. I/We agree, abide by and bound by all terms and
            conditions/ rules and regulations of
            the insurance contract/s, and you will in no way connected with the
            merits of any claim lodged
            by me/us with the insurer/s. If any of my/our claim being repudiated
            by the insurer for
            whatsoever reasons, I/we shall take up the same directly with
            insurer.</p>
          <p>I/We agree and understand that in the event of any claim under the
            group policy (excluding
            critical illness)is/are materialized, the claim will be directly
            paid to you and on receipt of
            claim amount and realization of entire amounts payable under the
            finance facility, you will
            release no due letter.</p>
        </div>


      </div>
    </div>
  </div>
  {{#if page-settings.show_footer}}
    <div class="footer-label" style="font-size: 10px;">
      For {{For_Applicant_Value}}
    </div>
  {{/if}}
  <div class="insurance_letter_csel_each_parent_row">
    <div>
      <table
        style="width: 100%; text-align: left; padding-top: 80px;  font-size: 12px;">
        <tr>
          <td style="width:33%; text-align:left;">
            {{#if applicant_name}}
              <div>{{applicant_name}}</div>
              <div style="font-weight:bold">{{insurer1_type}}</div>
            {{/if}}
          </td>
          <td style="width:33%; text-align:left;">
            {{#if co_applicant1_name}}
              <div>{{co_applicant1_name}}</div>
              <div style="font-weight:bold">{{insurer2_type}}</div>
            {{/if}}
          </td>
          <td style="width:33%; text-align:left;">
            {{#if co_applicant2_name}}
              <div>{{co_applicant2_name}}</div>
              <div style="font-weight:bold">{{insurer3_type}}</div>
            {{/if}}
          </td>
        </tr>
      </table>
    </div>
  </div>
  <div class="insurance_letter_csel_each_parent_row">
    <div>
      <table
        style="width: 100%; text-align: left; padding-top: 80px; font-size: 12px;">
        <tr>
          <td style="width:33%; text-align:left;">
            {{#if co_applicant3_name}}
              <div>{{co_applicant3_name}}</div>
              <div style="font-weight:bold">{{insurer4_type}}</div>
            {{/if}}
          </td>
          <td style="width:33%; text-align:left;">
            {{#if co_applicant4_name}}
              <div>{{co_applicant4_name}}</div>
              <div style="font-weight:bold">{{insurer5_type}}</div>
            {{/if}}
          </td>
          <td style="width:33%; text-align:left;">
            {{#if co_applicant5_name}}
              <div>{{co_applicant5_name}}</div>
              <div style="font-weight:bold">{{insurer6_type}}</div>
            {{/if}}
          </td>
        </tr>
      </table>
    </div>
  </div>
</body>

</html>

			 ///////////////////////////////end 


///new html code okayh now make the chnages okay as thge dynamic okay liek the first one 

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Insurance Consent Form</title>

<style>
body{
    font-family: Arial, sans-serif;
    font-size:11px;
    margin:15px;
    color:#000;
}



.title{
    text-align:center;
    font-weight:bold;
    font-size:16px;
    padding:10px;
}

.address{
    padding:5px 10px;
    line-height:1.4;
}

table{
    width:100%;
    border-collapse:collapse;
}

table td,
table th{
    border:1px solid #000;
    padding:4px;
    vertical-align:top;
}

th{
    background:#f2f2f2;
    text-align:center;
}

.section{
    padding:8px;
    line-height:1.5;
    text-align:justify;
}

.checkbox-group{
    display:flex;
    gap:10px;
    align-items:center;
}

.footer-sign{
    width:100%;
}

.footer-sign td{
    height:90px;
}

.signature-box{
    margin-top:40px;
}

.small-text{
    font-size:10px;
}
.consent-section{
    font-family: Arial, sans-serif;
    font-size: 12px;
    line-height: 1.35;
    color: #000;
}

.consent-section p{
    margin: 4px 0;
    text-align: justify;
}

.consent-section h4{
    margin: 10px 0 6px;
    font-size: 13px;
 
}

.premium-consent{
    display: flex;
    align-items: flex-start;
    gap: 5px;

}

.premium-consent input[type="checkbox"]{
    width: 18px;
    height: 18px;
    margin-top: 2px;
}

.line{
    display: inline-block;
    border-bottom: 1px solid #000;
    height: 14px;
    vertical-align: middle;
}

.line.long{
    width: 180px;
}

.premium-consent input[type="checkbox"]{
    width: 10px;
    height: 10px;
    margin-top: 2px;
}
</style>
</head>

<body>

<div class="container">

    <div class="title">
        CONSENT FOR OPTIONAL INSURANCE PRODUCT(S)
    </div>

    <div class="address">
        <strong>To</strong><br>
        CHOLAMANDALAM INVESTMENT AND FINANCE COMPANY LIMITED ("CIFCL"),<br>
        Chola Crest, C-54B, 5th Floor B-4, Thiru Vi Ka Industrial Estate,
        Guindy, Chennai - 600032.
    </div>

    <table>
        <tr>
            <td width="25%"><b>Date</b></td>
            <td width="25%"></td>
            <td width="25%"><b>Applicant Name</b></td>
            <td width="25%"></td>
        </tr>

        <tr>
            <td><b>C-O Applicant Name</b></td>
            <td></td>
            <td><b>Loan Application / Agreement No.</b></td>
            <td></td>
        </tr>
    </table>

    <div class="section small-text">
        NOTE: Each insurance product listed below is optional and is not a
        condition for sanction, disbursement or pricing of the loan.
        Insurance shall not influence underwriting decisions. Purchase
        of insurance products is voluntary and based on independent choice.
    </div>

    <div class="section">
        I/we confirm that I/we have received the separate product specific
        Key Features and Terms and Conditions sheet for each insurance
        product offered to me/us.
    </div>

    <table>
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
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
            </tr>

            <tr>
                <td>Cholamandalam MS General Insurance Co. Ltd</td>
                <td>Personal Accident Cover</td>
                <td></td>
                <td></td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
            </tr>

            <tr>
                <td>Bajaj General Insurance Company Ltd</td>
                <td>Personal Accident Cover</td>
                <td></td>
                <td></td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
            </tr>

            <tr>
                <td>Bajaj Life Insurance Company Ltd</td>
                <td>Life Insurance</td>
                <td></td>
                <td></td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
                <td>
                    <div class="checkbox-group">
                        <input type="checkbox"> NO
                        <input type="checkbox"> YES
                    </div>
                </td>
            </tr>

            <tr>
                <td>Other</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
            </tr>

        </tbody>
    </table>

    <!--<div class="section">-->
    <!--    I/We understand that purchase of insurance product(s) is voluntary-->
    <!--    and not mandatory for sanction or disbursement of loan.-->
    <!--    I also confirm that all information and documents required-->
    <!--    for applicable KYC and AML compliance have been provided.-->
    <!--</div>-->
    
    <!-- Consent for Financing / Payment of Premium -->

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
        (excluding hospital cash & critical illness), the claim amount will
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
           <input type="checkbox">  I/We expressly authorise CIFCL to pay the total premium of
            Rs. <span class="line long"></span>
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
        applicable insurer rules and deductions.
    </p>

</div>

    <table class="footer-sign">
        <tr>
            <td width="50%">
                <strong>Applicant Signature / Thumb Impression</strong>
                <div class="signature-box">
                    Name: __________________________<br><br>
                    Signature: ______________________
                </div>
            </td>

            <td width="50%">
                <strong>Co-Applicant Signature / Thumb Impression</strong>
                <div class="signature-box">
                    Name: __________________________<br><br>
                    Signature: ______________________
                </div>
            </td>
        </tr>
    </table>

</div>

</body>
</html>

			 ////////////////////
