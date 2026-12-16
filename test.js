console.log("Create Page (Wizard)-Applicants-onBeforeSave");
ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Validating customer details' });
var empty_data = ["", null, undefined];

//Rajeswari S -Code start
//  var address_List = [
//         "Address_Line_1",
//         "Address_Line_2",
//         "Communication_Address_Line1",
//         "Communication_Address_Line2",
//         "Address_1",
//         "Address_2"
//  ];
// var regex_pattern = /[!@#$%^&*()_\-+}[{.,']/;

// for (var fieldName of address_List) {
//     var fieldValue = ZDK.Page.getField(fieldName).getValue();

//     if (fieldValue) {
//         if (regex_pattern.test(fieldValue)) {
//             ZDK.Client.hideLoader();
//             ZDK.Client.showAlert('Kindly Enter the valid Address.');
//             return false;
//         }
//     }
//     break;
// }
//Rajeswari S -Code end

//business vintage check for co-app and guarantor starts
try {
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant" || ZDK.Page.getField("Applicants_Type").getValue() == "Guarantor") {

        var businessvintage = ZDK.Page.getField('Business_Vintage');
        businessvintage.setValue("")

        var dateofinc = ZDK.Page.getField('Date_of_Incorporation_Inception');
        var dateString = (dateofinc.getValue()).split("/").reverse().join("-");
        console.log(dateString)
        var dob = new Date(dateString);
        console.log(dob)
        var month_diff = Date.now() - dob.getTime();
        console.log(month_diff)
        var age_dt = new Date(month_diff);
        console.log(age_dt)
        var year = age_dt.getUTCFullYear();
        var month = age_dt.getUTCMonth();  //CTLZ-32495
        console.log(year)
        var age = Math.abs(year - 1970);
        console.log(String(age))
        var businessvintage = ZDK.Page.getField('Business_Vintage');
        businessvintage.setValue(age)
        businessvintage.setReadOnly(true)

 //CTLZ-32495 --> start
        var viewYear = "";
        var viewMonth = "";
        var yearMonthView = "";

        if (String(age) === "1" || String(age) === "0")
        {
            viewYear = String(age) + " Year ";
        } else {
            viewYear = String(age) + " Years ";
        }

        if (String(month) === "1" || String(month) === "0")
        {
            viewMonth += String(month) + " Month";
        } else {
            viewMonth += String(month) + " Months";
        }

        yearMonthView = viewYear.concat(viewMonth);
        var businessvintageview = ZDK.Page.getField('Business_Vintage1');
        businessvintageview.setValue(yearMonthView)
        businessvintageview.setReadOnly(true)
        //CTLZ-32495 --> end

        if (age < 2) {

            ZDK.Client.hideLoader();
            ZDK.Client.showAlert('Business Vintage should be greater than 2. Case cannot be proceeded');
            return false;
        }

       
    }
} catch (e) {
    console.log(e);
}

 // Sivaranjani added for DPDP - Coapplicant

    try {
        if (ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant") {
            debugger;
            ZDK.Client.showLoader({ type: "page", template: "spinner", message: "Loading..." });

             var app_id = "";
            if (ZDK.Page.getField("Record_No")) {
                    app_id = ZDK.Page.getField("Record_No").getValue();
                }
            var loan_id = ZDK.Page.getField("Account_Name");
            if (loan_id != null) {
                    loan_id = loan_id.getValue();
                    if (loan_id != null) {
                        loan_id = loan_id.id;
                    }
                }

            // var loan_record_id = $Page.record_id;
            // console.log(loan_record_id);

            var accInfo = ZDK.Apps.CRM.Accounts.fetchById(loan_id);
            console.log(accInfo);

            var app_date = accInfo._Application_Created_Time;
            console.log(app_date);

            if (app_date != null && app_date != "") {
                var date_slice = app_date.slice(0, 10);
                console.log(date_slice);

                var today_date = "2026-12-07";
                console.log(today_date);

                var proceed = false;
                if (date_slice > today_date) {
                    var proceed = true;
                }
            }

            console.log(app_id);
            console.log(loan_id);
            
            // Insurance Consent Status - Granted / NOT_Granted
            var insurance_consent = ZDK.Page.getField("Skype_ID").getValue();
            console.log("insurance_consent: " + insurance_consent);

            var normalizedConsent = insurance_consent ? String(insurance_consent).trim() : "";
            console.log("normalizedConsent: " + normalizedConsent);

            // Insurance Consent Code - CONSENT_INITIATED/CONSENT_FOUND
            var insurance_consent_code = ZDK.Page.getField("Twitter").getValue();
            console.log("insurance_consent_code: " + insurance_consent_code);

            var normalizedCode = insurance_consent_code ? String(insurance_consent_code).trim().toUpperCase() : "";
            console.log("normalizedCode: " + normalizedCode);

            debugger;

            if (normalizedConsent !== "GRANTED" && (normalizedCode == "" || normalizedCode == null)) {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert(
                    "This application is being processed without a recorded preference for available customer protection benefits."
                );
                return false;
            } else if (normalizedConsent !== "GRANTED" && normalizedCode === "CONSENT_INITIATED") {
                debugger;
                console.log("CONSENT_INITIATED");
                var insurance_response = ZDK.Apps.CRM.Functions.execute("CSEL_COAPP_RETRIGGER_DPDP_STATUS", { "id": app_id });
                console.log("insurance_response:" + insurance_response);
                var response = JSON.parse(insurance_response._details.output);
                console.log(response);
                var ins_status = response.success_status;
                var code = response.consent_code;
                var message = response.message;
                var insurance_consent = response.insurance_consent_status;
                console.log(insurance_consent);
                var insurance_consent_code = response.insurance_consent_code;
                console.log(insurance_consent_code);
                console.log("status: " + ins_status + "code: " + "message: " + message);
                if (insurance_consent != "GRANTED") {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert(
                        "This application is being processed without a recorded preference for available customer protection benefits."
                    );
                    return false;
                }
            }
            console.log("Insurance Consent Granted");
        }
    } catch (e) {
        console.error("Validation error:", e);
    }
        // Sivaranjani ended for DPDP

    // CTLZ-54713 Code Start
    try {
        var empty_data = ["", null, undefined];

        const isEmpty = (val) => empty_data.includes(val);

        var comm_pincode = ZDK.Page.getField('CA_Pincode')?.getValue();

        var loantype = ZDK.Page.getField("Loan_Type").getValue();
        
        var constitution = ZDK.Page.getField("Constitution_Type").getValue();
    
 if (ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant") {
            constitution = ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue();
        }
        // ZDK.Client.showLoader({ type: 'page', template: "spinner" });

        const condition = loantype == "Business Loan" && constitution != "Sole Proprietor"  

        
        if (!condition) {

            //  KYC FIELD CHECK
            var kycFields = {
                house: ZDK.Page.getField('House_Flat_Shop_Unit_No1').getValue(),
                addr1: ZDK.Page.getField('Address_Line_1').getValue(),
                addr2: ZDK.Page.getField('Address_Line_2').getValue(),
                landmark: ZDK.Page.getField('Landmark').getValue(),
                pincode: ZDK.Page.getField('Pincode').getValue(),
                area: ZDK.Page.getField('Area_or_Locality').getValue(),
                city: ZDK.Page.getField('City2').getValue(),
                state: ZDK.Page.getField('Kyc_State').getValue(),
                country: ZDK.Page.getField('Country').getValue(),
                years: ZDK.Page.getField('Years_at_KYC_Address').getValue(),
                months: ZDK.Page.getField('Months_at_KYC_Address').getValue(),
                owned: ZDK.Page.getField('Is_KYC_address_is_Rented_or_Owned').getValue()
            };

            for (let key in kycFields) {
                if (isEmpty(kycFields[key])) {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("KYC address fields are mandatory. Please complete all KYC details.");
                    return false;
                }
            }


            //  COMMUNICATION FIELD CHECK
            var commFields = {
                house: ZDK.Page.getField('Communication_House_Flat_Shop_Unit_No').getValue(),
                addr1: ZDK.Page.getField('Communication_Address_Line1').getValue(),
                addr2: ZDK.Page.getField('Communication_Address_Line2').getValue(),
                landmark: ZDK.Page.getField('Communication_Landmark').getValue(),
                pincode: comm_pincode,
                area: ZDK.Page.getField('Communication_Area_of_Locality').getValue(),
                city: ZDK.Page.getField('Communication_City').getValue(),
                state: ZDK.Page.getField('Communication_State_UT').getValue(),
                country: ZDK.Page.getField('Communication_Country').getValue(),
                years: ZDK.Page.getField('Years_at_Communication_Address').getValue(),
                months: ZDK.Page.getField('Months_at_Communication_Address').getValue(),
                owned: ZDK.Page.getField('Is_Communication_address_is_Rented_or_Owned').getValue()
            };

            for (let key in commFields) {
                if (isEmpty(commFields[key])) {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("Communication address fields are mandatory. Please complete all Communication details.");
                    return false;
                }
            }

            //  PERMANENT ADDRESS CHECK
            var perSameComm = ZDK.Page.getField("Permanent_address_same_as_Communication_address").getValue();
            var perSameKyc = ZDK.Page.getField("Permanent_address_same_as_KYC_address").getValue();

            if (perSameComm === true || perSameKyc === true) {
                var per_years = ZDK.Page.getField("Years_at_Permanent_Address");
                var per_months = ZDK.Page.getField("Months_at_Permanent_Address");

                if (isEmpty(per_years.getValue())) {
                    per_years.showError("Permanent address years is mandatory");
                    ZDK.Client.hideLoader();
                    return false;
                }

                if (isEmpty(per_months.getValue())) {
                    per_months.showError("Permanent address months is mandatory");
                    ZDK.Client.hideLoader();
                    return false;
                }
            }


            var Edu_Qualification = ZDK.Page.getField("Education_Qualification").getValue();

            if (isEmpty(Edu_Qualification)) {

                             ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("Education Qualification is mandatory.");
                    return false;
                
             }


        }


        

        // ZDK.Client.hideLoader();
        //return true;

    } catch (e) {
        ZDK.Client.hideLoader();
        console.error("Validation Error:", e);
        ZDK.Client.showAlert("Something went wrong during validation. Please try again.");
        return false;
    }
    // CTLZ-54713 Code End



//Sandhya - Aadhaar ocr check address - code start 
// try {
//     record_id = $Page.record_id;
//     var comm_address = "";
//     var per_address = "";
//     if (ZDK.Page.getField('CA_Enter_Type_of_Rental_Proof_to_Upload') && ZDK.Page.getField("Comm_Aadhar_replace_required").getValue()) {
//         comm_address = ZDK.Page.getField('CA_Enter_Type_of_Rental_Proof_to_Upload').getValue();
//     }
        
//     if (ZDK.Page.getField('PA_Enter_type_of_Rental_Proof_to_Upload') && ZDK.Page.getField("Per_Aadhar_replace_required").getValue()) {
//         per_address = ZDK.Page.getField('PA_Enter_type_of_Rental_Proof_to_Upload').getValue();
//     }
        
//     if (comm_address == 'Aadhaar card' || per_address == 'Aadhaar card') {
//         var aadhaaraddrOCRresp = ZDK.Apps.CRM.Functions.execute("addressproofaadharcheck", { app_id: record_id });
//         console.log(aadhaaraddrOCRresp);
//         ocrresp = aadhaaraddrOCRresp._details.output;
//         ocrresp = JSON.parse(ocrresp);
//         if (ocrresp.status == 'Failed') {
//             ZDK.Client.showAlert(ocrresp.message);
//             return false;
//         } else {
//             ZDK.Page.getField("Comm_Aadhar_replace_required").setValue(false);
//             ZDK.Page.getField("Per_Aadhar_replace_required").setValue(false);
//         }
//     }
// } catch (e) {
//     console.log(e);
// }
//Sandhya - Aadhaar ocr check address - code end 


/*
JIRA ID : CTLZ-30293
TYPE.   : ENHANCEMENT
AUTHOR  : Izzath Suhail
DATE    : 24-APR-2025
*/

// if (ZDK.Page.getField("Annual_Household_Income").getValue() == "Upto 3lakhs") {
//     console.log("AppCSCreateONBeforeSave");
//     ZDK.Client.hideLoader();
//     var val = ZDK.Client.showConfirmation('Case will be rejected if Annual Household Income is upto 3 lakh', 'Proceed', 'No');
//     if (val == true) {
//         console.log("true");
//         //CTLZ-35441 Izzath Suhail starts
//     var id = ZDK.Page.getField("LAN_NO").getValue().id;
//     var rec_id = ZDK.Page.getField("Applicant_details").getValue().id;
//         console.log(rec_id);
//         var response = ZDK.Apps.CRM.Contacts.fetchById(rec_id);
//      console.log(response);
//         console.log(response._Account_Name_Lookup_Id);
//         console.log(response._LAN_NO);
//         var record_id = response._Account_Name_Lookup_Id;
//         var loan_no = response._LAN_NO;
    
//         error_code = "REJAHINOTMET";
//         rejection_type = "Annual Household Income"
//         message_error = "System Reject on Annual household. Case cannot be proceeded"
//         ZDK.Page.getField("Rejected").setValue(true)
//     var data = { 'Rejected_1': ZDK.Page.getField("Rejected").getValue(), 'Reject_Code': error_code,'Application_no': loan_no,'record_id': record_id };
//         var fun_cr_res = ZDK.Apps.CRM.Functions.execute("reject_record_create", { 'LADATA': encodeURIComponent(JSON.stringify(data)), "rejection_codes": error_code, "rejection_type": rejection_type });
//               ZDK.Client.hideLoader();
//             ZDK.Client.showAlert('System Reject on Annual household. Case cannot be proceeded');
//         // ZDK.Client.navigateTo('record_list', { module: 'Accounts', custom_view_id: '564272000014416891', custom_data: [{ key: "value" }] }, '_self');
            
//             var reject_code = "";
//             try {
//                 rest_param = { "triggered_from": "Employement.onChange.Annual.Reject" }
//                 headers = {};

//                 var response1 = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Loan_Application", rest_param);

//                 var current_data = response1._details.output;
//                 console.log(current_data)
//                 var convert_data = JSON.parse(current_data);

//                 if (convert_data.error_message == "mismatch id") {
//                     console.log("system failed");

//                 }
//                 else if (response1._code == "INVALID_DATA") {
//                     console.log("system failed")
//                 }
//                 else if (convert_data.status == "success") {
//                     reject_code = convert_data.Reject_Code;
//                 }
//                 else if (convert_data.status == "failed") {
//                     cosole.log("function failed")
//                 }
//             }
//             catch (e) {
//                 console.log(e)
//                 var param_map = {"details": details, "error_message": e, "action_performed": ">Get Reject Code" };
//                 var param_map_str = JSON.stringify(param_map);  
//                 var rest_param = { "triggered_from": "Error_Message", "param_map": encodeURI(param_map_str) }
//                 var response = ZDK.Apps.CRM.Functions.execute("client_script_assistance_error_message",rest_param);
//             }
//         console.log(reject_code);
           


        
//     } else {
//         ZDK.Page.getField("Annual_Household_Income").setValue("");
//     //    return false; // Cancel the action
//     return true;
//     }
//     console.log("response22");
//     console.log(response);
// }

// ends



//business vintage check for co-app and guarantor starts

//Mandatory check before API call starts
try {
    var kyc = ZDK.Page.getField("KYC_Validated");
    if (kyc) {
        // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        kyc = kyc.getValue();
        if (kyc != null && kyc != "") {
            var system_apis = ["House_Flat_Shop_Unit_No1", "Address_Line_1", "Address_Line_2", "Landmark", "Area_or_Locality", "Pincode", "City2", "Kyc_State", "Country", "Years_at_KYC_Address", "Months_at_KYC_Address", "Is_KYC_address_is_Rented_or_Owned", "Communication_House_Flat_Shop_Unit_No", "Communication_Address_Line1", "Communication_Address_Line2", "Communication_Address_Line2", "Communication_City", "Communication_Country", "Communication_District", "Communication_State_UT", "Years_at_Communication_Address", "Months_at_Communication_Address", "Communication_Landmark", "Is_Communication_address_is_Rented_or_Owned", "Correspondence_Address_Same_as"];
            var mandatory_flag = false;
            for (var i = 0; i < system_apis.length; i++) {
                if (ZDK.Page.getField(system_apis[i]).getValue() == null || ZDK.Page.getField(system_apis[i]) == "") {
                    mandatory_flag = true;
                }
            }
            var conditional_check = [];
            var conditional_apis = { "Permanent": ["House_Flat_Shop_Unit_No", "Address_1", "Address_2", "Landmark1", "Area_or_Locality1", "PA_Pincode", "PA_City1", "PA_District1", "PA_State1", "PA_Country1", "Years_at_Permanent_Address", "Months_at_Permanent_Address", "Is_Permanent_address_is_Rented_or_Owned"], "kyc_proof": ["Relationship_with_Owner"], "communication_proof": ["Com_Relationship_with_Owner"], "communication_proof_rent": [], "permanent_proof_rent": [], "permanent_proof": ["Ownership_type"], "electricity_kyc": ["KYC_Electricity_Customer_Id_No", "KYC_Electricity_Service_Provider_Name"], "electricity_comm": ["Electricity_Customer_ID_No", "Electricity_Service_Provider_Name"], "electricity_per": ["Electricity_CustomerID_No", "Electricity_Service_Provider"], "property_kyc": ["KYC_Property_Number", "KYC_Property_Bill_state", "KYC_Property_Bill_City"], "property_comm": ["Property_Number3", "Property_Bill_State", "Property_Bill_City1"], "property_per": ["Property_Number", "Property_Bill_State0", "Property_Bill_City"], "landline_comm": ["Landline_Std_Code", "Landline_No", "Landline_City_Name1"], "mobile_comm": ["Postpaid_Mobile_No"], "png_comm": ["Consumer_ID", "BP_Name", "Service_Provider"], "lpg_comm": ["LPG_ID_NO"], "voter_comm": ["Voter_ID"], "passport_comm": ["Passport_Number1", "Passport_File_No2", "Date_of_Issue2", "Passport_Issuing_Country1", "DOB", "Passport_Expiry_Date1"], "dl_comm": ["Driving_Licence_No1", "DOB"], "landline_per": ["Landline_Std_Code1", "Landline_Number", "Landline_CityName"], "mobile_per": ["Postpaid_Mobile_Number"], "png_per": ["Consumer_ID1", "BP_No", "PNG_Service_Provider"], "lpg_per": ["LPG_ID"], "voter_per": ["Voter_ID1"], "passport_per": ["Passport_Number", "Passport_File_No1", "Date_of_Issue1", "Passport_Issuing_Country2", "DOB1", "Passport_Expiry_Date2"], "dl_per": ["Driving_Licence_No", "DOB1"] };
            //conditional checks
            var kyc_type = ZDK.Page.getField("Is_KYC_address_is_Rented_or_Owned").getValue();
            console.log(kyc_type);
            
            if (kyc_type === "Owned") {
                var kyc_proof_type = ZDK.Page.getField("Enter_type_of_ownership_to_be_uploaded").getValue();
                console.log(kyc_proof_type);
                if (kyc_proof_type != null) {
                    conditional_check.push("kyc_proof");
                    if (kyc_proof_type === "Electricity Bill") {
                        conditional_check.push("electricity_kyc");
                    } else if (kyc_proof === "Property Tax Receipt") {
                        conditional_check.push("property_kyc");
                    }
                }
            }
            var comm_type = ZDK.Page.getField("Is_Communication_address_is_Rented_or_Owned").getValue();

            console.log(comm_type);
            if (comm_type === "Owned") {
                var com_proof_type = ZDK.Page.getField("Com_Enter_type_of_ownership_to_be_uploaded").getValue();
                 console.log(com_proof_type);
                if (com_proof_type != null) {
                    if (!ZDK.Page.getField("Communication_address_same_as_KYC_address").getValue()) {
                        conditional_check.push("communication_proof");
                        if (com_proof_type === "Electricity Bill") {
                            conditional_check.push("electricity_comm");
                        } else if (com_proof_type === "Property Tax Receipt") {
                            conditional_check.push("property_comm");
                        }
                    }
                }
            } else if (comm_type === "Rented") {
                var com_proof_type = ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue();
                console.log(com_proof_type);
                if (!ZDK.Page.getField("Communication_address_same_as_KYC_address").getValue()) {
                    // conditional_check.push("communication_proof_rent");
                    console.log("com_proof_type");
                    if (com_proof_type === "Electricity Bill") {
                        conditional_check.push("electricity_comm");
                    } else if (com_proof_type === "Property or Municipal Tax receipt") {
                        conditional_check.push("property_comm");
                    } else if (com_proof_type === "Telephone bill") {
                        conditional_check.push("landline_comm");
                    } else if (com_proof_type === "Post-paid mobile phone bill") {
                        conditional_check.push("mobile_comm");
                    } else if (com_proof_type === "Piped gas bill") {
                        conditional_check.push("png_comm");
                    } else if (com_proof_type === "Gas cylinder bill") {
                        conditional_check.push("lpg_comm");
                    }
                    // else if (com_proof_type === "Voter Id") {
                    //     conditional_check.push("voter_comm");
                    // } else if (com_proof_type === "Valid passport") {
                    //     conditional_check.push("passport_comm");
                    // } else if (com_proof_type === "Driving License") {
                    //     conditional_check.push("dl_comm");
                    // }
                }
            }
             console.log(ZDK.Page.getField("House_Flat_Shop_Unit_No").getValue());
            if (ZDK.Page.getField("House_Flat_Shop_Unit_No").getValue() != null) {
                if (!ZDK.Page.getField("Permanent_address_same_as_Communication_address").getValue() && !ZDK.Page.getField("Permanent_address_same_as_KYC_address").getValue()) {
                    conditional_check.push("Permanent");
                    var per_type = ZDK.Page.getField("Is_Permanent_address_is_Rented_or_Owned").getValue();
                    if (per_type === "Owned") {
                        var per_proof_type = ZDK.Page.getField("Permanent_Enter_type_of_ownership_to_be_uploaded").getValue();
                        if (per_proof_type != null) {
                            conditional_check.push("permanent_proof");
                            if (per_proof_type === "Electricity Bill") {
                                conditional_check.push("electricity_per");
                            } else if (per_proof_type === "Property Tax Receipt") {
                                conditional_check.push("property_per");
                            }
                        }
                    } else if (per_type === "Rented") {
                        var per_proof_type = ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue();
                        // conditional_check.push("permanent_proof_rent");
                        console.log(per_proof_type);
                        if (per_proof_type === "Electricity Bill") {
                            conditional_check.push("electricity_per");
                        } else if (per_proof_type === "Property or Municipal Tax receipt") {
                            conditional_check.push("property_per");
                        } else if (per_proof_type === "Telephone bill") {
                            conditional_check.push("landline_per");
                        } else if (per_proof_type === "Post-paid mobile phone bill") {
                            conditional_check.push("mobile_per");
                        } else if (per_proof_type === "Piped gas bill") {
                            conditional_check.push("png_per");
                        } else if (per_proof_type === "Gas cylinder bill") {
                            conditional_check.push("lpg_per");
                        }
                        // else if (per_proof_type === "Voter Id") {
                        //     conditional_check.push("voter_per");
                        // } else if (per_proof_type === "Valid passport") {
                        //     conditional_check.push("passport_per");
                        // } else if (per_proof_type === "Driving License") {
                        //     conditional_check.push("dl_per");
                        // }
                    }
                }
            }
            console.log(ZDK.Page.getField("Correspondence_Address_Same_as").getValue());
            if (ZDK.Page.getField("Correspondence_Address_Same_as").getValue() == "Permanent Address") {
                conditional_check.push("Permanent");
            }
            console.log(conditional_check);
            console.log(conditional_check.length);
            if (conditional_check.length === 0)
            {
                 mandatory_flag = false;
            }
            // console.log("page records:", $Page.record);
            for (var c = 0; c < conditional_check.length; c++) {
                console.log(conditional_check[c])
                var conditional_map = conditional_apis[conditional_check[c]];
                for (var i = 0; i < conditional_map.length; i++) {
                    let data_value = ZDK.Page.getField(conditional_map[i]).getValue();

                    if (empty_data.includes(data_value)) {
                        mandatory_flag = true;
                        break;
                    } else if (conditional_map[i] === "KYC_Upload_Ownership_Proof" || conditional_map[i] === "Upload_Proof_of_Current_Address" || conditional_map[i] === "Address_Proof_Upload") {
                        if (data_value.length == 0) {
                            mandatory_flag = true;
                            break;
                        } else if (data_value[0].hasOwnProperty("_delete")) {
                            mandatory_flag = true;
                            break;
                        }
                    }
                }
            }
            if (mandatory_flag) {
                console.log("mand132");
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert("Please enter all mandatory fields");
                return false;
                // return true;
            }
            // try {
            //     if (empty_data.includes(ZDK.Page.getField("Marital_Status").getValue())) {
            //         ZDK.Client.hideLoader();
            //         ZDK.Client.showAlert("Please enter Marital Status");
            //         return false;
            //     }
            // } catch (mandatory_err) {

            // }
        }
    }
} catch (e) {
    console.log(e)
}
//swathi - same proof validation
//   try {
//         var kyc_owned_proof = ZDK.Page.getField("Enter_type_of_ownership_to_be_uploaded").getValue();
//         var ca_owned_proof = ZDK.Page.getField("Com_Enter_type_of_ownership_to_be_uploaded").getValue();
//         var ca_rent_proof = ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue();
//         var pa_owned_proof = ZDK.Page.getField("Permanent_Enter_type_of_ownership_to_be_uploaded").getValue();
//         var pa_rent_proof = ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue();
//         var ca_proof = ca_owned_proof ? ca_owned_proof : ca_rent_proof;
//         var pa_proof = pa_owned_proof ? pa_owned_proof : pa_rent_proof;
//         const KYC = 0, CA = 1, PA = 2;
//         var comm_same_as_kyc = ZDK.Page.getField("Communication_address_same_as_KYC_address").getValue();
//         var per_same_as_kyc = ZDK.Page.getField("Permanent_address_same_as_KYC_address").getValue();
//         var per_same_as_comm = ZDK.Page.getField("Permanent_address_same_as_Communication_address").getValue();


//         var groups = [
//             { name: "KYC Address", value: kyc_owned_proof },
//             { name: "Communication Address", value: ca_proof },
//             { name: "Permanent Address", value: pa_proof }
//         ];

//         const comparisons = [
//             ...(comm_same_as_kyc ? [] : [[KYC, CA]]),
//             ...(per_same_as_kyc ? [] : [[KYC, PA]]),
//             ...(per_same_as_comm ? [] : [[CA, PA]]),
//         ];
//         console.log(comparisons);
//         debugger
//         var error = false;
//         for (const [i, j] of comparisons) {
//             if (
//                 groups[i].value &&
//                 groups[j].value &&
//                 groups[i].value === groups[j].value
//             ) {
//                 ZDK.Client.showAlert("Same proof used for '" + groups[i].name + "' and '" + groups[j].name + "'. Use different proofs."); 
//                 error = true;
//             }
//         }
//         if (error) {
//             return false;
//         }
// }
//     catch (e) {
//         console.log(e)
// }
    
try {
    var constitution_type = "";
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Applicant") {
        if (ZDK.Page.getField("Constitution_Type")) {
            constitution_type = ZDK.Page.getField("Constitution_Type").getValue();
        }
    }
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant") {
        if (ZDK.Page.getField("Co_Applicant_Constitution_Type")) {
            constitution_type = ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue();
        }
    }
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Guarantor") {
        if (ZDK.Page.getField("Guarantor_Constitution_Type")) {
            constitution_type = ZDK.Page.getField("Guarantor_Constitution_Type").getValue();
        }
    }
    if (constitution_type != "Sole Proprietor" && constitution_type != null && constitution_type != "") {
        var flag = false;
        if (ZDK.Page.getField('Entity_proof').getValue() === null) {
            flag = true;
        }
        if (ZDK.Page.getField('Address').getValue() === null) {
            flag = true;
        }
        if (ZDK.Page.getField('BA_Pincode').getValue() === null) {
            flag = true;
        }
        if (ZDK.Page.getField('Is_Business_Address_is_Owned_or_Rented').getValue() === null) {
            flag = true;
        }
        if (ZDK.Page.getField('Years_at_Business_Address1').getValue() === null) {
            flag = true;
        }
        // if (ZDK.Page.getField('UDYAM_Registered').getValue() === null && ZDK.Page.getField("Applicants_Type").getValue() === 'Applicant') {
        //     flag = true;
        // }
        if (flag) {
            ZDK.Client.hideLoader();
            console.log("flag");
            ZDK.Client.showAlert("Please enter all mandatory fields")
            return false;
        }
    }
} catch (e) {
    console.log(e);
}
//Mandatory check before API call ends

//pincode check for applicant starts
try {
    var constitution_type = "";
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Applicant") {
        if (ZDK.Page.getField("Constitution_Type")) {
            constitution_type = ZDK.Page.getField("Constitution_Type").getValue();
        }
    }
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant") {
        if (ZDK.Page.getField("Co_Applicant_Constitution_Type")) {
            constitution_type = ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue();
        }
    }
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Guarantor") {
        if (ZDK.Page.getField("Guarantor_Constitution_Type")) {
            constitution_type = ZDK.Page.getField("Guarantor_Constitution_Type").getValue();
        }
    }
    if (constitution_type == null) {
        constitution_type = "";
    }
    if (ZDK.Page.getField("Applicants_Type").getValue() == "Applicant" && constitution_type == "") {
        if (ZDK.Page.getField("CA_Pincode")) {
            if (ZDK.Page.getField("CA_Pincode").getValue()) {
                var ba_pincode = ZDK.Page.getField("CA_Pincode").getValue().name;
                console.log(ba_pincode)
                if (ZDK.Page.getField("Source_pincode").getValue() != null) {
                    if (ZDK.Page.getField("Source_pincode").getValue().toString() === ba_pincode.toString()) {
                    } else {
                        ZDK.Client.hideLoader();
                        ZDK.Client.showAlert("Selected Communication Pincode does not match with Source Pincode.")
                        return false;
                    }
                }
            }
        }
        if (ZDK.Page.getField("BA_Pincode")) {
            if (ZDK.Page.getField("BA_Pincode").getValue()) {
                var ba_pincode = ZDK.Page.getField("BA_Pincode").getValue().name;
                console.log(ba_pincode)
                if (ZDK.Page.getField("Source_pincode").getValue() != null) {
                    if (ZDK.Page.getField("Source_pincode").getValue().toString() === ba_pincode.toString()) {
                    } else {
                        ZDK.Client.hideLoader();
                        ZDK.Client.showAlert("Selected Business Pincode does not match with Source Pincode.")
                        return false;
                    }
                }
            }
        }
    } else if (ZDK.Page.getField("Applicants_Type").getValue() == "Applicant" && constitution_type != "") {
        if (ZDK.Page.getField("BA_Pincode")) {
            if (ZDK.Page.getField("BA_Pincode").getValue()) {
                var ba_pincode = ZDK.Page.getField("BA_Pincode").getValue().name;
                console.log(ba_pincode)
                if (ZDK.Page.getField("Source_pincode").getValue() != null) {
                    if (ZDK.Page.getField("Source_pincode").getValue().toString() === ba_pincode.toString()) {
                    } else {
                        ZDK.Client.hideLoader();
                        ZDK.Client.showAlert("Selected Business Pincode does not match with Source Pincode.")
                        return false;
                    }
                }
            }
        }
    }
} catch (e) {
    console.log(e);
}
//pincode check for applicant ends 

//proof check starts
    try {

        if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() != null) {

            if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Aadhaar card") {

                if ((ZDK.Page.getField("Identification_Type").getValue() != null && ZDK.Page.getField("Identification_Type").getValue() == "Aadhar") || (ZDK.Page.getField("KYC_Validated").getValue() != null && ZDK.Page.getField("KYC_Validated").getValue() == "Aadhar KYC Digilocker")) {

                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;

                }
                if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Aadhaar card") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }
            else if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Voter Id") {

                if (ZDK.Page.getField("Identification_Type").getValue() == "Voter ID") {
                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;
                }
                if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Voter Id") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }
            else if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Driving License") {

                if (ZDK.Page.getField("Identification_Type").getValue() == "Driving License") {
                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;

                }
                if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Driving License") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }
            else if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Valid passport") {

                if (ZDK.Page.getField("Identification_Type").getValue() == "Passport No") {
                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;
                }
                 if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Valid passport") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }

        }

        ///PA_Enter_type_of_Rental_Proof_to_Upload	



        if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() != null) {

            if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Aadhaar card") {

                if ((ZDK.Page.getField("Identification_Type").getValue() != null && ZDK.Page.getField("Identification_Type").getValue() == "Aadhar") || (ZDK.Page.getField("KYC_Validated").getValue() != null && ZDK.Page.getField("KYC_Validated").getValue() == "Aadhar KYC Digilocker")) {

                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;
                }
                if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Aadhaar card") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }
            else if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Voter Id") {

                if (ZDK.Page.getField("Identification_Type").getValue() == "Voter ID") {
                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;
                }
                if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Voter Id") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }
            else if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Driving License") {

                if (ZDK.Page.getField("Identification_Type").getValue() == "Driving License") {
                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;
                }
                if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Driving License") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }
            else if (ZDK.Page.getField("PA_Enter_type_of_Rental_Proof_to_Upload").getValue() == "Valid passport") {

                if (ZDK.Page.getField("Identification_Type").getValue() == "Passport No") {
                    ZDK.Client.showAlert("Proof used for KYC, Please select another type of Proof");
                    return false;

                }
                 if (ZDK.Page.getField("CA_Enter_Type_of_Rental_Proof_to_Upload").getValue() == "Valid passport") {
                    ZDK.Client.showAlert("Same proof used for Permanent Address and Communication Address. Use different proofs");
                    return false;
                }
            }

        }

    

    } catch (e) {
        console.log(e);
    }

//proof check ends

//system mandatory fields check start
// try {
//     var empty_data = ["", null, undefined];
//     var comm_pincode = ZDK.Page.getField('CA_Pincode').getValue();
//     console.log("testing");
//     if (!empty_data.includes(comm_pincode)) {
//         var kyc_house = ZDK.Page.getField('House_Flat_Shop_Unit_No1').getValue();
//         var kyc_addr1 = ZDK.Page.getField('Address_Line_1').getValue();
//         var kyc_addr2 = ZDK.Page.getField('Address_Line_2').getValue();
//         var kyc_land_mark = ZDK.Page.getField('Landmark').getValue();
//         var kyc_pincode = ZDK.Page.getField('Pincode').getValue();
//         var kyc_area = ZDK.Page.getField('Area_or_Locality').getValue();
//         var kyc_city = ZDK.Page.getField('City2').getValue();
//         var kyc_state = ZDK.Page.getField('Kyc_State').getValue();
//         var kyc_country = ZDK.Page.getField('Country').getValue();
//         var kyc_years = ZDK.Page.getField('Years_at_KYC_Address').getValue();
//         var kyc_months = ZDK.Page.getField('Months_at_KYC_Address').getValue();
//         var kyc_owned = ZDK.Page.getField('Is_KYC_address_is_Rented_or_Owned').getValue();

//         var comm_house = ZDK.Page.getField('Communication_House_Flat_Shop_Unit_No').getValue();
//         var comm_addr1 = ZDK.Page.getField('Communication_Address_Line1').getValue();
//         var comm_addr2 = ZDK.Page.getField('Communication_Address_Line2').getValue();
//         var comm_land_mark = ZDK.Page.getField('Communication_Landmark').getValue();
//         var comm_area = ZDK.Page.getField('Communication_Area_of_Locality').getValue();
//         var comm_city = ZDK.Page.getField('Communication_City').getValue();
//         var comm_state = ZDK.Page.getField('Communication_State_UT').getValue();
//         var comm_country = ZDK.Page.getField('Communication_Country').getValue();
//         var comm_years = ZDK.Page.getField('Years_at_Communication_Address').getValue();
//         var comm_months = ZDK.Page.getField('Months_at_Communication_Address').getValue();
//         var comm_owned = ZDK.Page.getField('Is_Communication_address_is_Rented_or_Owned').getValue();

//         var per_years = ZDK.Page.getField("Years_at_Permanent_Address");
//         var per_months = ZDK.Page.getField("Months_at_Permanent_Address");

//         if (empty_data.includes(comm_years)) {
//             ZDK.Page.getField('Years_at_Communication_Address').showError("Please enter a valid Years at Communication Address");
//             ZDK.Client.hideLoader();
//             return false;
//         }
//         if (empty_data.includes(comm_months)) {
//             ZDK.Page.getField('Months_at_Communication_Address').showError("Please enter a valid Months at Communication Address");
//             ZDK.Client.hideLoader();
//             return false;
//         }
//         if (empty_data.includes(kyc_years)) {
//             ZDK.Page.getField('Years_at_KYC_Address').showError("Please enter a valid Years at KYC Address");
//             ZDK.Client.hideLoader();
//             return false;
//         }
//         if (empty_data.includes(kyc_months)) {
//             ZDK.Page.getField('Months_at_KYC_Address').showError("Please enter a valid Months at KYC Address");
//             ZDK.Client.hideLoader();
//             return false;
//         }

//         if (ZDK.Page.getField("Permanent_address_same_as_Communication_address").getValue() === true || ZDK.Page.getField("Permanent_address_same_as_KYC_address").getValue() === true) {
//             if (empty_data.includes(per_years.getValue())) {
//                 per_years.showError("Please enter a valid Years at KYC Address");
//                 ZDK.Client.hideLoader();
//                 return false;
//             }
//             if (empty_data.includes(per_months.getValue())) {
//                 per_months.showError("Please enter a valid Months at KYC Address");
//                 ZDK.Client.hideLoader();
//                 return false;
//             }
//         }

//         if (empty_data.includes(kyc_house) || empty_data.includes(kyc_addr1) || empty_data.includes(kyc_addr2) || empty_data.includes(kyc_land_mark) || empty_data.includes(kyc_pincode) || empty_data.includes(kyc_area) || empty_data.includes(kyc_city) || empty_data.includes(kyc_state) || empty_data.includes(kyc_country) || empty_data.includes(kyc_years) || empty_data.includes(kyc_months) || empty_data.includes(kyc_owned) || empty_data.includes(comm_house) || empty_data.includes(comm_addr1) || empty_data.includes(comm_addr2) || empty_data.includes(comm_land_mark) || empty_data.includes(comm_pincode) || empty_data.includes(comm_area) || empty_data.includes(comm_city) || empty_data.includes(comm_state) || empty_data.includes(comm_country) || empty_data.includes(comm_years) || empty_data.includes(comm_months) || empty_data.includes(comm_owned)) {
//             ZDK.Client.hideLoader();
//             ZDK.Client.showAlert("Please fill all the mandatory.");
//             return false;
//         }
//     }
// } catch (e) {
//     console.log(e)
// }


//system mandatory fields check completed




// api failures start

try {
    // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Validating customer details...' });

    // Add_Business_Address check
    var empty_data = ["", undefined, null];

    var Sole_Proprietor_Docs = ZDK.Page.getSubform("Sole_Proprietor_Docs").getValues();
    var Add_Business_Address = ZDK.Page.getSubform("Add_Business_Address").getValues();

    var Do_you_have_additional_business_proof = ZDK.Page.getField("Do_you_have_additional_business_proof").getValue();
    var Entity_proof = ZDK.Page.getField("Entity_proof").getValue();

    if (ZDK.Page.getField("ITR_failed").getValue()) {
        let flag_failed = false;
        if (Entity_proof === "IT Returns") {
            let IT_Returns_Status = ZDK.Page.getField("IT_Returns_Status").getValue();
            if (empty_data.includes(IT_Returns_Status) || IT_Returns_Status !== "Valid") {
                flag_failed = true;
            }
        }
        if (flag_failed == false && Do_you_have_additional_business_proof === "Yes") {
            for (let i = 0; i < Sole_Proprietor_Docs.length; i++) {
                if (Sole_Proprietor_Docs[i].Entity_Document_Proof === "IT Returns") {
                    if (Sole_Proprietor_Docs[i].Verified !== "Yes") {
                        flag_failed = true;
                        break;
                    }
                }
            }
        }
        ZDK.Page.getField("ITR_failed").setValue(flag_failed);
    }

    if (ZDK.Page.getField("Udyam_failed").getValue()) {
        let flag_failed = false;
        if (Entity_proof === "Udyam" || ZDK.Page.getField("UDYAM_Registered") === "Yes") {
            let Name_of_Enterprise_as_per_UDYAM = ZDK.Page.getField("Name_of_Enterprise_as_per_UDYAM").getValue();
            if (empty_data.includes(Name_of_Enterprise_as_per_UDYAM)) {
                flag_failed = true;
            }
        }
        if (flag_failed == false && Do_you_have_additional_business_proof === "Yes") {
            for (let i = 0; i < Sole_Proprietor_Docs.length; i++) {
                if (Sole_Proprietor_Docs[i].Entity_Document_Proof === "Udyam") {
                    if (Sole_Proprietor_Docs[i].Verified !== "Yes") {
                        flag_failed = true;
                        break;
                    }
                }
            }
        }
        ZDK.Page.getField("Udyam_failed").setValue(flag_failed);
    }

    if (ZDK.Page.getField("Business_address_proof_failed").getValue()) {
        // Entity_EB_Consumer_Name, Property_Owner_Name1, Entity_Property_Address
        let flag_failed = false;
        if (ZDK.Page.getField("Is_Business_Address_is_Owned_or_Rented").getValue() === "Owned") {
            if (ZDK.Page.getField("Entity_Enter_type_of_ownership_to_be_uploaded").getValue() === "Property Tax Receipt") {
                if (empty_data.includes(ZDK.Page.getField("Entity_Property_Address").getValue()) && empty_data.includes(ZDK.Page.getField("Property_Owner_Name1").getValue())) {
                    flag_failed = true;
                }
            }
        }

        if (flag_failed === false && ZDK.Page.getField("Is_Business_Address_is_Owned_or_Rented").getValue() === "Owned") {
            if (ZDK.Page.getField("Entity_Enter_type_of_ownership_to_be_uploaded").getValue() === "Electricity Bill") {
                if (empty_data.includes(ZDK.Page.getField("Entity_EB_Consumer_Name").getValue())) {
                    flag_failed = true;
                }
            }
        }
        if (flag_failed === false && ZDK.Page.getField("Do_you_have_additional_business_address").getValue() === "Yes") {
            for (let i = 0; i < Add_Business_Address.length; i++) {
                if (Add_Business_Address[i].Is_Business_Address_Rented_or_Owned === "Owned") {
                    if (Add_Business_Address[i].Enter_Type_of_Ownership_to_be_uploaded === "Electricity Bill") {
                        if (empty_data.includes(Add_Business_Address[i].Consumer_Name)) {
                            flag = true;
                            break;
                        }
                    }
                    else if (Add_Business_Address[i].Enter_Type_of_Ownership_to_be_uploaded === "Property Tax Receipt") {
                        if (empty_data.includes(Add_Business_Address[i].Property_Address) && empty_data.includes(Add_Business_Address[i].Owner_Name)) {
                            flag = true;
                            break;
                        }
                    }
                }
            }
        }

        ZDK.Page.getField("Business_address_proof_failed").setValue(flag_failed);

    }
} catch (e) {
    console.log("catch at api failures:", e);
}
// api failures end

//address size check start
try {
    var constitution = ZDK.Page.getField("Constitution_Type1").getValue();
    console.log(constitution)
    if (constitution == null || constitution == "" || constitution == "Sole Proprietor") {
        var app_type = ZDK.Page.getField("Applicants_Type").getValue()
        var add1 = ZDK.Page.getField('Address_Line_1').getValue()
        var add2 = ZDK.Page.getField('Address_Line_2').getValue()
        // Sandhya - if block  code comment - removing hardstop  for < 5 char
        // if (add1.length < 5 || add2.length < 5) {
        //     ZDK.Client.hideLoader();
        //     ZDK.Client.showAlert("KYC Address line should be more than 5 characters");
        //     return false;
        // }
        var add1 = ZDK.Page.getField('Communication_Address_Line1').getValue()
        var add2 = ZDK.Page.getField('Communication_Address_Line2').getValue()
        // Sandhya - if block  code comment - removing hardstop  for < 5 char
        // if (add1.length < 5 || add2.length < 5) {
        //     ZDK.Client.hideLoader();
        //     ZDK.Client.showAlert("Communication Address line should be more than 5 characters");
        //     return false;
        // }
        var landmark_ca = ZDK.Page.getField('Communication_Landmark').getValue()
        var house_ca = ZDK.Page.getField('Communication_House_Flat_Shop_Unit_No').getValue()
        if (add1.length > 255 || add2.length > 255 || landmark_ca.length > 255 || house_ca.length > 255) {
            ZDK.Client.hideLoader();
            ZDK.Client.showAlert("Communication Address fields should not exceed 255 characters");
            return false;
        }
        var add1 = ZDK.Page.getField('Address_1').getValue()
        var add2 = ZDK.Page.getField('Address_2').getValue()
        // Sandhya - if block  code comment - removing hardstop  for < 5 char
        // if (add1 != null && add1 != "") {
        //     if (add1.length < 5 || add2.length < 5) {
        //         ZDK.Client.hideLoader();
        //         ZDK.Client.showAlert("Permanent Address line should be more than 5 characters");
        //         return false;
        //     }
        // }
        var kyc_check = ZDK.Page.getField("Is_Communication_address_is_Rented_or_Owned").getValue();
        if (kyc_check == null || kyc_check == "") {
            ZDK.Client.hideLoader();
            ZDK.Client.showAlert("Is communication address rented or owned cannot be empty");
            return false;
        }
    }
} catch (address_catch) {
    console.log(address_catch);
}
//address size check ends

//sherlock api starts
try {
    var report = ZDK.Page.getField("Sherlock_Report_Generated").getValue();
    if (report === "No") {
        // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Validating customer details' });
        var app_type = ZDK.Page.getField("Applicants_Type").getValue()
        console.log("inside sherlock")
        try {
            var loanid = ZDK.Page.getField("Account_Name");
            console.log(loanid.getValue().id)
            var loanapp = ZDK.Apps.CRM.Accounts.fetchById(loanid.getValue().id);
        } catch (lookup_err) {
            var param_map = {
                "Log_Message": "lookup_err" + lookup_err,
                "API_Logger_Name": "Sherlock Internal Error",
                "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
                "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
                "API": "Sherlock Internal Error",
                "Applicant": $Page.record_id
            };
            var param_map_str = JSON.stringify(param_map);

            rest_param = { "param_map": encodeURI(param_map_str) }
            headers = {};

            //var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
            //var response_map = JSON.parse(response_error._details.output);
            var loanapp = {};
        }
        try {
            var id_map = null;
            var sherlock_flag = false;
            var con_type = ZDK.Page.getField("Constitution_Type1").getValue()
            var app_id_type = "";
            var app_id_no = "";
            if (app_type === "Applicant") {
                if (con_type == null || con_type == "" || con_type === "Sole Proprietor") {
                    app_id_type = "O01";
                    var emp_type = ZDK.Page.getField("Applicant_Employment_Type").getValue()
                    if (emp_type != "Salaried") {
                        sherlock_flag = true;
                        phone = loanapp.Phone;
                        email = loanapp.Entity_Email;
                        var pan = ZDK.Page.getField("Applicant_PAN_No").getValue();
                        id_map = { "ID": { "APPLICANT-ID-VALUE": pan, "APPLICANT-ID-TYPE": "ID07" } };
                        app_id_no = pan;
                    }
                }
            } else {
                phone = ZDK.Page.getField("Mobile_No").getValue();
                email = ZDK.Page.getField("Personal_Email_ID").getValue();

                console.log("Personal_Email_ID " + email);
                
                if (app_type === "Co-applicant") {
                    con_type = ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue();
                    if (con_type == null || con_type == "" || con_type === "Sole Proprietor") {
                        app_id_type = "O01";
                        var emp_type = ZDK.Page.getField("Co_Applicant_Employment_Type").getValue()
                        if (emp_type != "Salaried") {
                            var pan = ZDK.Page.getField("Co_App_PAN_No").getValue();
                            if (pan != null && pan != "") {
                                id_map = { "ID": { "APPLICANT-ID-VALUE": pan, "APPLICANT-ID-TYPE": "ID07" } };
                                app_id_no = pan;
                                sherlock_flag = true;
                            } else {
                                var iden_type = ZDK.Page.getField("Identification_Type").getValue()
                                if (iden_type != null && iden_type != "") {
                                    if (iden_type === "Voter ID") {
                                        id_map = { "ID": { "APPLICANT-ID-VALUE": ZDK.Page.getField("Voter_ID_No").getValue(), "APPLICANT-ID-TYPE": "ID02" } };
                                        app_id_no = ZDK.Page.getField("Voter_ID_No").getValue();
                                        sherlock_flag = true;
                                    } else if (iden_type === "Passport No") {
                                        id_map = { "ID": { "APPLICANT-ID-VALUE": ZDK.Page.getField("Passport_No").getValue(), "APPLICANT-ID-TYPE": "ID01" } };
                                        app_id_no = ZDK.Page.getField("Passport_No").getValue();
                                        sherlock_flag = true;
                                    } else if (iden_type === "Driving License") {
                                        id_map = { "ID": { "APPLICANT-ID-VALUE": ZDK.Page.getField("Driving_License_No").getValue(), "APPLICANT-ID-TYPE": "ID06" } };
                                        app_id_no = ZDK.Page.getField("Driving_License_No").getValue();
                                        sherlock_flag = true;
                                    }
                                }
                            }
                        }
                    }

                } else if (app_type === "Guarantor") {
                    con_type = ZDK.Page.getField("Guarantor_Constitution_Type").getValue();
                    if (con_type == null || con_type == "" || (con_type).includes("Sole Proprietor")) {
                        app_id_type = "O01";
                        var emp_type = ZDK.Page.getField("Guarantor_Employment_Type").getValue()
                        if (emp_type != "Salaried") {
                            var pan = ZDK.Page.getField("Guarantor_PAN_No").getValue();
                            if (pan != null && pan != "") {
                                id_map = { "ID": { "APPLICANT-ID-VALUE": pan, "APPLICANT-ID-TYPE": "ID07" } };
                                app_id_no = pan;
                                sherlock_flag = true;
                            } else {
                                var iden_type = ZDK.Page.getField("Identification_Type").getValue()
                                if (iden_type != null && iden_type != "") {
                                    if (iden_type === "Voter ID") {
                                        id_map = { "ID": { "APPLICANT-ID-VALUE": ZDK.Page.getField("Voter_ID_No").getValue(), "APPLICANT-ID-TYPE": "ID02" } };
                                        app_id_no = ZDK.Page.getField("Voter_ID_No").getValue();
                                        sherlock_flag = true;
                                    } else if (iden_type === "Passport No") {
                                        id_map = { "ID": { "APPLICANT-ID-VALUE": ZDK.Page.getField("Passport_No").getValue(), "APPLICANT-ID-TYPE": "ID01" } };
                                        app_id_no = ZDK.Page.getField("Passport_No").getValue();
                                        sherlock_flag = true;
                                    } else if (iden_type === "Driving License") {
                                        id_map = { "ID": { "APPLICANT-ID-VALUE": ZDK.Page.getField("Driving_License_No").getValue(), "APPLICANT-ID-TYPE": "ID06" } };
                                        app_id_no = ZDK.Page.getField("Driving_License_No").getValue();
                                        sherlock_flag = true;
                                    }
                                }
                            }
                        }
                    }
                }
            }
            var today = new Date();
            var dd = String(today.getDate()).padStart(2, '0');
            var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
            var yyyy = today.getFullYear();
            var finalMap = {};
            today = dd + '-' + mm + '-' + yyyy;
        } catch (sher_err_1) {
            var param_map = {
                "Log_Message": "sher_err_1" + sher_err_1,
                "API_Logger_Name": "Sherlock Internal Error",
                "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
                "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
                "API": "Sherlock Internal Error",
                "Applicant": $Page.record_id
            };
            var param_map_str = JSON.stringify(param_map);

            rest_param = { "param_map": encodeURI(param_map_str) }
            headers = {};

            //var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
        }
        if (sherlock_flag) {
            try {
                var dob = ZDK.Page.getField("Date_of_Birth").getValue();
                console.log(dob)
                dob = dob.replaceAll("/", "-")
                console.log(dob)
                var gender = ZDK.Page.getField("Gender").getValue();
                if (gender == null || gender == "") {
                    gender = loanapp.Gender
                }
                var age = ZDK.Page.getField("Age").getValue();
                var city = ZDK.Page.getField("Communication_City").getValue();
                var pincode = ZDK.Page.getField("CA_Pincode").getValue().name;
                var first = ZDK.Page.getField("First_Name1").getValue();
                var middle = ZDK.Page.getField("Middle_Name").getValue();
                var last = ZDK.Page.getField("Last_Name").getValue();
                // Sandhya- code start - 02-01-2025- for communication address special character removal
                var house_ca = ZDK.Page.getField('Communication_House_Flat_Shop_Unit_No').getValue();
                var comm_add1 = ZDK.Page.getField('Communication_Address_Line1').getValue();
                var comm_add2 = ZDK.Page.getField('Communication_Address_Line2').getValue();
                var comm_land_mark = ZDK.Page.getField('Communication_Landmark').getValue();
                var comm_area = ZDK.Page.getField('Communication_Area_of_Locality').getValue();
                var state = ZDK.Page.getField('Communication_State_UT').getValue();
                //Sandhya - code starts -28-01-2025 - for address line1 < 5 char appending add1 & add2 field
                var add1 = house_ca + " " + comm_add1 + " " + comm_add2;
                var add2 = comm_land_mark + " " + comm_area;
                console.log("--SAN----> " + add1);
                console.log("--SAN----> " + add2);
                //Sandhya - code end-28-01-2025 - for address line1 < 5 char appending add1 & add2 field
                reg_x = /[^a-zA-Z0-9 .]/g;
                add1 = add1.replace(reg_x, " ");
                add2 = add2.replace(reg_x, " ");
                //house_ca = house_ca.replace(reg_x, " ");
                // comm_area = comm_area.replace(reg_x, " ");
                // console.log(add1);
                // For junk char removal
                add1 = add1.replace(/[^ -~]/g, ' ');
                add2 = add2.replace(/[^ -~]/g, ' ');
                // house_ca = house_ca.replace(/[^ -~]/g,' ');
                // comm_area = comm_area.replace(/[^ -~]/g,' ');                    
                // Sandhya- code end - 02-01-2025- for communication address special character removal

                add1 = add1.substring(0, 255);
                add2 = add2.substring(0, 99);
                var g_val = "";
                if (gender === "Male") {
                    g_val = "G01";
                } else if (gender === "Female") {
                    g_val = "G02";
                } else if (gender === "Others" || gender === "Third Gender") {
                    g_val = "G03";
                }
                var fullname = "";
                if (middle) {
                    fullname = first + " " + middle + " " + last;
                } else {
                    fullname = first + " " + last;
                }
                //New code Start --------------------------------
                try {
                    var param_map = { "state": state };

                    var param_map_str = JSON.stringify(param_map);

                    rest_param = { "triggered_from": "Applicants.onBeforeSave.sherlock.GET.Search1", "param_map": encodeURI(param_map_str) }
                    headers = {};

                    var response1 = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Applicant", rest_param);

                    var current_data = response1._details.output;
                    console.log(current_data)
                    var convert_data = JSON.parse(current_data);

                    if (convert_data.error_message == "mismatch id") {
                        console.log("system failed");

                    }
                    else if (response1._code == "INVALID_DATA") {
                        console.log("system failed")
                    }
                    else if (convert_data.status == "success") {
                        var response = convert_data.Data;
                    }
                    else if (convert_data.status == "failed") {
                        cosole.log("function failed")
                    }
                }
                catch (e) {
                    console.log(e)
                }
                //New code End --------------------------------
                code = response[0].Sherlock_State_Code;
                var lan = ZDK.Page.getField("LAN_NO").getValue()
                var app_id = "";
                if (ZDK.Page.getField("Record_No")) {
                    app_id = ZDK.Page.getField("Record_No").getValue();
                }
                var loan_id = ZDK.Page.getField("Account_Name");
                if (loan_id != null) {
                    loan_id = loan_id.getValue();
                    if (loan_id != null) {
                        loan_id = loan_id.id;
                    }
                }
                var name_val = "";
                if (ZDK.Page.getField("First_Name1").getValue() != null) {
                    name_val = name_val + ZDK.Page.getField("First_Name1").getValue();
                }
                if (ZDK.Page.getField("Middle_Name").getValue() != null) {
                    name_val = name_val + " " + ZDK.Page.getField("Middle_Name").getValue();
                }
                if (ZDK.Page.getField("Last_Name").getValue() != null) {
                    name_val = name_val + " " + ZDK.Page.getField("Last_Name").getValue();
                }
            } catch (sher_err) {
                var param_map = {
                    "Log_Message": "sher_err" + sher_err,
                    "API_Logger_Name": "Sherlock Internal Error",
                    "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
                    "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
                    "API": "Sherlock Internal Error",
                    "Applicant": $Page.record_id
                };
                var param_map_str = JSON.stringify(param_map);

                rest_param = { "param_map": encodeURI(param_map_str) }
                headers = {};

                //var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
            }
            var parameters = { "REQUEST-FILE": { "HEADER-SEGMENT": { "REQUEST-ACTION-TYPE": "SUBMIT", "DATE-OF-REQUEST": today, "RESPONSE-FORMAT": "HTML", "REQUEST-TYPE": "SHERLOCK|SHERLOCK-HTML" }, "INQUIRY": { "APPLICATION-SEGMENT": { "APPLN-ID": lan, "APPLN-DT": ["", today], "APPLN-VALUE": 300000, "TERM": 36, "APPLN-TYPE": "IA04", "APPLICANT-SEGMENT": { "APPLICANT": { "APPLICANT-TYPE": app_id_type, "APPLICANT-ID": app_id_no, "GENDER": g_val, "APPLICANT-NAME": { "NAME1": fullname, "NAME2": "", "NAME3": "", "NAME4": "", "NAME5": "" }, "DOB": { "DOB-DATE": dob, "AGE-AS-ON": today, "AGE": age.toString() }, "IDS": id_map, "ADDRESSES": { "ADDRESS": { "ADDRESS-TYPE": "D05", "ADDRESS-LINE1": add1, "ADDRESS-LINE2": add2, "CITY": city, "STATE": code, "PIN": pincode } }, "PHONES": { "PHONE": { "TELE-NO": phone, "TELE-NO-TYPE": "P03" } }, "E-MAILS": { "E-MAIL": { "EMAIL-TYPE": "EMT01", "EMAIL-ID": email } } } } } } } };
            console.log(parameters)
            /*
                JIRA ID : CTLZ-46047 - BRD - Sherlock API trigger to be moved to in-principal stage
                TYPE.   : ENHANCEMENT
                AUTHOR  : A Shankar
                DATE    : 06-11-2025
                NOTE    : Modification
            */
            // Modification Starts
            // console.log("CTLZ-46047 - Sherlock Trigger - Inprinciple Implementation - Applicants - Create Page (Wizard) - Sherlock and Posidex API - onBeforeSave");
            // var newResponse = ZDK.Apps.CRM.Functions.execute("CSEL_SHERLOCK_CAPTURE_INPUTS", { api_details: encodeURIComponent(JSON.stringify(parameters)), app_no: lan, app_type: app_type, pan: pan, app_id: app_id, loan_id: loan_id, name_val: name_val, trigger: "Sherlock Trigger - Inprinciple Implementation - Applicants - Create Page (Wizard) - Sherlock and Posidex API - onBeforeSave" });
            // console.log(newResponse);
            // Modification Ends
            /*
                JIRA ID : CTLZ-46047 - BRD - Sherlock API trigger to be moved to in-principal stage
                TYPE.   : ENHANCEMENT
                AUTHOR  : A Shankar
                DATE    : 06-11-2025
                NOTE    : Modification
            */
            // Modification Starts
            /*
            var response = ZDK.Apps.CRM.Functions.execute("Sherlock_API", { api_details: encodeURIComponent(JSON.stringify(parameters)), app_no: lan, app_type: app_type, pan: pan, app_id: app_id, loan_id: loan_id, name_val: name_val });
            console.log(response)

            var response_map = JSON.parse(response._details.output);
            if (response_map.status == "Success") {
                ZDK.Page.getField("Sherlock_Report_Generated").setValue("Yes");
                ZDK.Page.getField("Trigger_Verification").setValue(true);
            }
            else if (response_map.status == "Failed") {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert(response_map.message);
                ZDK.Page.getField("Trigger_Verification").setValue(true);


                return false;


            }
            else if (response_map.status == "Rejected") {
                ZDK.Page.getField("Sherlock_Report_Generated").setValue("Yes");
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert(response_map.message);
                ZDK.Page.getField("Trigger_Verification").setValue(true);
                return true;
            }
            */
        }
    }
} catch (sherlock_main) {
    var param_map = {
        "Log_Message": "sherlock_main" + sherlock_main,
        "API_Logger_Name": "Sherlock Internal Error",
        "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
        "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
        "API": "Sherlock Internal Error",
        "Applicant": $Page.record_id
    };
    var param_map_str = JSON.stringify(param_map);

    rest_param = { "param_map": encodeURI(param_map_str) }
    headers = {};

    //var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
}
//sherlock api ends

//gst check starts
try {
    var gst = ZDK.Page.getField("GST").getValue();
    if (gst) {
        var subform = ZDK.Page.getForm().getValues().Primary_GST_Data;
        console.log(subform)
        var flag = false;
        var index;
        var message = "not selected";
        for (var i = 0; i < subform.length; i++) {
            if (!flag) {
                if (subform[i].Primary_GST) {
                    flag = true;
                    message = "no duplicate"
                    index = i;
                }
            } else {
                if (subform[i].Primary_GST) {
                    message = "duplicate"
                    break;
                }
            }
        }
        if (message === "no duplicate") {
            if (!subform[index].Reason_for_Selecting_Primary_G) {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert('Please enter the reason for selecting primary GST IN!');
                return false;
            }
        } else if (message === "duplicate") {
            // ZDK.Client.showMessage('Select any one bank only!', { type: 'error' });
            ZDK.Client.hideLoader();
            ZDK.Client.showAlert('Please select any one GST IN as primary GST Details!');
            return false;
        } else if (message === "not selected") {
            ZDK.Client.hideLoader();
            ZDK.Client.showAlert('Please select a GST IN to proceed!');
            return false;
        }
    }
} catch (e) {
    console.log(e)
}
//gst check starts

//cibil api starts
try {
    // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Validating customer details' });
    try {
        var app_type = ZDK.Page.getField("Applicants_Type").getValue();
        // Sivaranjani added the below mentioned financial condition
        console.log(app_type);
        var loantype = ZDK.Page.getField("Loan_Type").getValue();
        console.log("Loan type" + loantype);
        var constitution = ZDK.Page.getField("Constitution_Type").getValue();
        console.log("constitution" + constitution);
        var coapp_type = ZDK.Page.getField("Co_Applicant_Type").getValue();
        console.log("Coapplicant type" + coapp_type);
        console.log("coapp_type" + coapp_type.includes("Individual"));
        var coapp_background = ZDK.Page.getField("Co_Applicant_background").getValue(); 
        console.log("coapp_background" + coapp_background);
        console.log("coapp_background_non" + coapp_background.includes("Non"));
        // Ended
        var proceed_cibil = false;
        var name_val = "";
        var pan_val = "";
        console.log(financial);
        debugger
        // Sivaranjani added the below mentioned financial & Business loan and coapp types in if condition
        if (((loantype == "Personal Loan" || loantype == "Professional Loan" || (loantype == "Business Loan" && constitution == "Sole Proprietor")) && (app_type === "Co-applicant" && (!coapp_background.includes("Non")))) || (loantype == "Business Loan" && (constitution != "Sole Proprietor") && (coapp_type != null && coapp_type != "" && (coapp_type.includes("Individual") || coapp_type.includes("Entity"))) && app_type === "Co-applicant")) {
            var emp_type = ZDK.Page.getField("Co_Applicant_Employment_Type").getValue();
            var con_type = ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue();
            name_val = ZDK.Page.getField("Co_Applicant_Name").getValue();
            if (emp_type != null && emp_type != "") {
                proceed_cibil = true;
            } else {
                if (con_type != "" && con_type != "") {
                    if (con_type === "Sole Proprietor") {
                        proceed_cibil = true;
                    }
                }
            }
            debugger
            if (proceed_cibil) {
                var id_val = "";
                var prof = ZDK.Page.getField("Co_Applicant_Profile").getValue();
                if (prof === "PAN") {
                    id_val = ZDK.Page.getField("Co_App_PAN_No").getValue();
                    pan_val = id_val;
                } else {
                    if (ZDK.Page.getField("Co_App_PAN_No").getValue() != null) {
                        id_val = ZDK.Page.getField("Co_App_PAN_No").getValue();
                    } else {
                        var kyc_type = ZDK.Page.getField("KYC_Validated").getValue();
                        if (kyc_type == "OCR Check") {
                            var iden = ZDK.Page.getField("Identification_Type").getValue();
                            if (iden == "Voter ID") {
                                id_val = ZDK.Page.getField("Voter_ID_No").getValue();
                                id_type = "02";
                            } else if (iden == "Passport No") {
                                id_val = ZDK.Page.getField("Passport_No").getValue();
                                id_type = "03";
                            } else if (iden == "Driving License") {
                                id_val = ZDK.Page.getField("Driving_License_No").getValue();
                                id_type = "04";
                            } else {
                                proceed_cibil = false;
                            }
                        } else {
                            proceed_cibil = false;
                        }
                        // //remove
                        // id_val = "BDEPA3260J";
                        // //remove
                    }
                }
            }
        } else if (app_type === "Guarantor") {
            var emp_type = ZDK.Page.getField("Guarantor_Employment_Type").getValue();
            var con_type = ZDK.Page.getField("Guarantor_Constitution_Type").getValue();
            name_val = ZDK.Page.getField("Guarantor_Name").getValue();
            if (emp_type != null && emp_type != "") {
                proceed_cibil = true;
            } else {
                if (con_type != "" && con_type != "") {
                    if (con_type === "Sole Proprietor") {
                        proceed_cibil = true;
                    }
                }
            }
            if (proceed_cibil) {
                var id_val = "";
                var prof = ZDK.Page.getField("Guarantor_Profile").getValue();
                if (prof === "PAN") {
                    id_val = ZDK.Page.getField("Guarantor_PAN_No").getValue();
                    pan_val = id_val;
                } else {
                    if (ZDK.Page.getField("Guarantor_PAN_No").getValue() != null) {
                        id_val = ZDK.Page.getField("Guarantor_PAN_No").getValue();
                    } else {
                        var kyc_type = ZDK.Page.getField("KYC_Validated").getValue();
                        if (kyc_type == "OCR Check") {
                            var iden = ZDK.Page.getField("Identification_Type").getValue();
                            if (iden == "Voter ID") {
                                id_val = ZDK.Page.getField("Voter_ID_No").getValue();
                                id_type = "02";
                            } else if (iden == "Passport No") {
                                id_val = ZDK.Page.getField("Passport_No").getValue();
                                id_type = "03";
                            } else if (iden == "Driving License") {
                                id_val = ZDK.Page.getField("Driving_License_No").getValue();
                                id_type = "04";
                            } else {
                                proceed_cibil = false;
                            }
                        } else {
                            proceed_cibil = false;
                        }
                        // //remove
                        // id_val = "BDEPA3260J";
                        // //remove
                    }
                }
            }
        }
    } catch (cibil_catch_1) {
        var param_map = {
            "Log_Message": "cibil_catch_1" + cibil_catch_1,
            "API_Logger_Name": "Cibil Internal Error",
            "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
            "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
            "API": "Cibil Internal Error",
            "Applicant": $Page.record_id
        };
        var param_map_str = JSON.stringify(param_map);

        rest_param = { "param_map": encodeURI(param_map_str) }
        headers = {};

        var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
    }
    try {
        //CTLZ-67402 - BL/PR Scorecard Start 1
        if((loantype == "Professional Loan" && !coapp_background.includes("Non")) && (app_type === "Co-applicant"))
        {
            proceed_cibil = true;
            // var prof_score_call = true;
        }
        //CTLZ-67402 - BL/PR Scorecard End 1

        //CTLZ-67402 - BL/PR Scorecard Start 1

        //CTLZ-67402 - BL Non Sole Scorecard Start 1
        if (loantype == "Business Loan") {
            var business_score_call = false;
            if((constitution != "Sole Proprietor" && coapp_background.includes("Non")) && (app_type === "Co-applicant" && coapp_type.includes("Individual")))
            {
                var relationship = ZDK.Page.getField("Relationship_with_Primary_applicant").getValue();
                console.log("relationship type" + relationship);
                relations = ["Co-Pasners","Chairman","Trustee","Major Share holder","Karta","Director","Partner"];
                if (relations.includes(relationship))
                {
                // ZDK.Client.hideLoader();
                ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                const record_id = ZDK.Page.getField("Account_Name").getValue().id;
                console.log(record_id);               
                const pl_scorecard_params = { "account_module_id": record_id, "action": "CHECK_VALUE_CHANGE_BLNONSOL" };
                const pl_scorecard_response = ZDK.Apps.CRM.Functions.execute("pl_scorecard", { "getParams": encodeURI(JSON.stringify(pl_scorecard_params)) });
                const response = JSON.parse(pl_scorecard_response._details.output);
                console.log(response)
                if (response)
                {
                    business_score_call = true;
                }

                }
                //  proceed_cibil = true;
                //   business_score_call = true;
            }
        }
        //CTLZ-67402 - BL Non Sole Scorecard End 1
        //CTLZ-67402 - BL/PR Scorecard End 1

        if (proceed_cibil) {
            try {
                var cibil_flag = ZDK.Page.getField("CIBIL").getValue();
            } catch (cibil_catch_3) {
                var param_map = {
                    "Log_Message": "cibil_catch_3" + cibil_catch_3,
                    "API_Logger_Name": "Cibil Internal Error",
                    "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
                    "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
                    "API": "Cibil Internal Error",
                    "Applicant": $Page.record_id
                };
                var param_map_str = JSON.stringify(param_map);

                rest_param = { "param_map": encodeURI(param_map_str) }
                headers = {};

                var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
            }
            if (!cibil_flag) {
                try {
                   
                    var lan_no = ZDK.Page.getField("LAN_NO").getValue()
                    var pan = id_val;
                    var first = ZDK.Page.getField("First_Name1").getValue();
                    var last = ZDK.Page.getField("Last_Name").getValue();
                    var dob = ZDK.Page.getField("Date_of_Birth").getValue();
                    var gender = ZDK.Page.getField("Gender").getValue();
                    var loan = ZDK.Page.getField("Account_Name").getValue().id;
                    // var requested = ZDK.Page.getField("Requested_Loan_Amount").getValue();
                    // var amt = ZDK.Page.getField("Total_Monthly_Obligation").getValue();
                    // var state = ZDK.Page.getField("Application_Status").getValue()
                    // console.log(state)
                    var pincode = ZDK.Page.getField("CA_Pincode").getValue()
                    var addline1 = ZDK.Page.getField("Communication_Address_Line1").getValue()
                    var addline2 = ZDK.Page.getField("Communication_Address_Line2").getValue()
                    //Sandhya - CTLZ-32222 for Cibil fail issue
                    addline1 = addline1 + addline2;
                    var phone = ZDK.Page.getField("Mobile_No").getValue();
                    var Co_Applicant_Type = ZDK.Page.getField("Co_Applicant_Type").getValue();

                    // var employer_name = ZDK.Page.getField("Employer_Name").getValue()
                    var id = "";
                    if (ZDK.Page.getField("Record_No")) {
                        id = ZDK.Page.getField("Record_No").getValue();
                    }
                } catch (cibil_catch_4) {
                    var param_map = {
                        "Log_Message": "cibil_catch_4" + cibil_catch_4,
                        "API_Logger_Name": "Cibil Internal Error",
                        "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
                        "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
                        "API": "Cibil Internal Error",
                        "Applicant": $Page.record_id
                    };
                    var param_map_str = JSON.stringify(param_map);

                    rest_param = { "param_map": encodeURI(param_map_str) }
                    headers = {};

                    var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
                }
                //Sandhya -Code starts- CTLZ-30163 - For co applicant first name special char removal in Cibil
                reg_x = /[^a-zA-Z0-9 .]/g;
                if (first != null) {
                   first = first.replace(reg_x, " ");
                }
                if (last != null) {
                   last = last.replace(reg_x, " ");
                }
                //Sandhya -Code end- CTLZ-30163 - For co applicant first name special char removal in Cibil
                //Sandhya - New Cibil change - code
                var parameters = { "loan_type": loantype, "constitution": constitution, "pan": pan, "requested": requested, "first_name": first, "last_name": last, "dob": dob, "gender": gender, "pincode": pincode, "amt": amt, "employer_name": employer_name, "phone": phone, "applicant_type": app_type, "application_no": lan_no, "Name": name_val, "loan_id": loan, "addline1": addline1, "addline2": addline2, "id": id, "id_type": id_type, "Co_Applicant_Type": Co_Applicant_Type ,"Co_Applicant": ZDK.Page.getField("Co_Applicant_background").getValue()};
                console.log(parameters);
                // return false;
                // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Validating customer details' });
                var response = ZDK.Apps.CRM.Functions.execute("cibil_mock", { details: encodeURIComponent(JSON.stringify(parameters)) });
                console.log(response)
                console.log(response._details.output)
                // Sandhya - New Cibil reject - code start 
                let rtn_msg_json = JSON.parse(response._details.output);
                const message = rtn_msg_json.message;
                const code = rtn_msg_json.Code;
                if (code == "Failed") {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert(message);
                    return false;
                }
                else if (message != "" && message != null) {
                    var data = { "record_id": ZDK.Page.getField("Account_Name").getValue().id, "Reject_Code": code ,"Rejected":true,'CIBIL': true, "app_id":$Page.record_id,"applicant_type": app_type,"pan": pan};
                    var fun_cr_res = ZDK.Apps.CRM.Functions.execute("reject_record_create", { 'LADATA': encodeURIComponent(JSON.stringify(data)), "rejection_type": "cibil" });
                    ZDK.Page.getField("CIBIL").setValue(true);
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert(message + " \nKindly click on 'Okay' button to navigate to Listing Page.");
                    ZDK.Client.navigateTo('record_list', { module: 'Accounts', custom_view_id: '564272000014416891', custom_data: [{ key: "value" }] }, '_self');
                    // return true;
                } else {
                    ZDK.Page.getField("CIBIL").setValue(true);
                    //CTLZ-67402 - BL/PR Scorecard Start
                    if (prof_score_call) {
                        try {
                            ZDK.Client.hideLoader();
                            ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });

                            const record_id = ZDK.Page.getField("Account_Name").getValue().id;
                            console.log(record_id);
                            
                            const pl_scorecard_params = { "account_module_id": record_id, "action": "CHECK_VALUE_CHANGE" };
                            const pl_scorecard_response = ZDK.Apps.CRM.Functions.execute("pl_scorecard", { "getParams": encodeURI(JSON.stringify(pl_scorecard_params)) });
                            const response = JSON.parse(pl_scorecard_response._details.output);
                            if (response) {
                                const pl_scorecard_params = { "account_module_id": record_id, "action": "API_CALL" , "action_type" : "PR_CoApp"};
                                const pl_scorecard_response = ZDK.Apps.CRM.Functions.execute("pl_scorecard", { "getParams": encodeURI(JSON.stringify(pl_scorecard_params)) });
                                const response = JSON.parse(pl_scorecard_response._details.output);

                                const finalRejectStatus = response.finalRejectStatus;
                                const apiStatus = response?.apiStatus
                                // if (apiStatus == "Failed") {
                                //     ZDK.Client.hideLoader();
                                //     ZDK.Client.showAlert('PL Scorecard Api Failed. Case cannot proceed, Please Retry Again');
                                //     return false;
                                // } else {
                                finalRejectStatus = "Y";
                                if (finalRejectStatus == "Y") {
                                    const pl_scorecard_params = { "account_module_id": record_id, "action": "REJECTION_CALL", "applicant_type": "Applicant" };
                                    const pl_scorecard_response = ZDK.Apps.CRM.Functions.execute("pl_scorecard", { "getParams": encodeURI(JSON.stringify(pl_scorecard_params)) });
                                    ZDK.Client.hideLoader();
                                    ZDK.Client.showAlert('System Reject on Scorecard norms not met. Case cannot be proceeded further');
                                    ZDK.Client.navigateTo('record_list', { module: 'Accounts', custom_view_id: '564272000014416891', custom_data: [{ key: "value" }] }, '_self');
                                    return false;

                                } else {
                                    console.log("REJECTION_CALL Failed")
                                    ZDK.Client.hideLoader();
                                }
                                // }
                                ZDK.Client.hideLoader();
                            } else {
                                console.log("API_CALL Failed")
                                ZDK.Client.hideLoader();

                            }

                        } catch (error) {
                            ZDK.Client.hideLoader();
                            console.log("PL Scorecard Error", error);
                        }
                        finally {
                            ZDK.Client.hideLoader();
                        }
                     }
                    //CTLZ-67402 - BL/PR Scorecard End
                    //CTLZ-67402 - BL Non Sole Scorecard Start 1
    
                    if (business_score_call)
                    {

                    debugger;
                    var response_loader = ZDK.Apps.CRM.Functions.execute("Csel_generic_timeout",{
                            "id": $Page.record_id
                        });
                    console.log(response_loader._details.output);
                    var response_loader_json = response_loader._details.output;
                    console.log(response_loader_json);
                    if (response_loader_json == "") {
                    const record_id = ZDK.Page.getField("Account_Name").getValue().id;
                    console.log(record_id);
                    const scorecard_response = ZDK.Apps.CRM.Functions.execute(
                        "Score_card_test_fn",
                        {
                            "id": record_id,
                            "module": "Bank_details_Create"
                        }
                    );
                    const scorecard_output = JSON.parse(
                        scorecard_response._details.output
                    );
                    const res = scorecard_output.response.data.execution_path[0].response.response_body;
                    console.log("Scorecard response body:", res);
                    const scorecardResponse = JSON.parse(res);
                    const finalCustomerSegmentation = scorecardResponse.finalCustomerSegmentation;
                    debugger;
                    const finalRejectReason = scorecardResponse.finalRejectReason
                    
                    console.log(
                        "finalCustomerSegmentation:",
                        finalCustomerSegmentation
                    );
                    if (finalCustomerSegmentation != null && finalCustomerSegmentation != "") {
                        const reject_params = {
                            "account_module_id": record_id,
                            "action": "CHECK_BL_REJECT",
                            "finalCustomerSegmentation": finalCustomerSegmentation
                        };
                        const reject_response = ZDK.Apps.CRM.Functions.execute(
                            "pl_scorecard",
                            {
                                "getParams": encodeURI(JSON.stringify(reject_params))
                            }
                        );
                        const reject_output = reject_response._details.output;
                        console.log("Reject API response:", reject_output);
                        const finalRejectStatus = reject_output;
                        console.log(
                            "finalRejectStatus:",
                            finalRejectStatus
                        );
                        if (finalRejectStatus == "Y") {
                            ZDK.Client.hideLoader();
                          
                            ZDK.Client.showAlert(
                                'System Reject on scorecard norms not met. Case cannot be proceeded further.\nREASONS : ' +
                                (finalRejectReason || '')
                            );

                            ZDK.Client.navigateTo(
                                'record_list',
                                {
                                    module: 'Accounts',
                                    custom_view_id: '564272000014078080',
                                    custom_data: [
                                        {
                                            key: "value"
                                        }
                                    ]
                                },
                                '_self'
                            );
                            return false;
                        } else {
                            ZDK.Client.hideLoader();
                            console.log("REJECTION_CALL Failed");
                        }
                    } else
                    {
                        ZDK.Client.hideLoader();
                        console.log("finalCustomerSegmentation is empty");
                    }
                    }
                    }
                    else
                    {
                    ZDK.Client.hideLoader();
                    console.log("API_CALL Failed");
                    }
                    //CTLZ-67402 - BL Non Sole Scorecard End 1

                }
                // Sandhya - New Cibil reject - code end
            }
        }
    } catch (cibil_catch_2) {
        var param_map = {
            "Log_Message": "cibil_catch_2" + cibil_catch_2,
            "API_Logger_Name": "Cibil Internal Error",
            "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
            "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
            "API": "Cibil Internal Error",
            "Applicant": $Page.record_id
        };
        var param_map_str = JSON.stringify(param_map);

        rest_param = { "param_map": encodeURI(param_map_str) }
        headers = {};

        var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
    }
} catch (cibil_catch_5) {
    var param_map = {
        "Log_Message": "cibil_catch_5" + cibil_catch_5,
        "API_Logger_Name": "Cibil Internal Error",
        "Application_Number": ZDK.Page.getField("LAN_NO").getValue(),
        "Loan_Application": ZDK.Page.getField("Account_Name").getValue(),
        "API": "Cibil Internal Error",
        "Applicant": $Page.record_id
    };
    var param_map_str = JSON.stringify(param_map);

    rest_param = { "param_map": encodeURI(param_map_str) }
    headers = {};

    var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
}
//cibil api ends

//Ownership Proof check starts
try {
    var pan = "";
    var c_i = "";
    var constitution = ZDK.Page.getField("Constitution_Type1").getValue()
    if (app_type === "Applicant") {
        pan = ZDK.Page.getField("Applicant_PAN_No").getValue();
    } else if (app_type === "Co-applicant") {
        pan = ZDK.Page.getField("Co_App_PAN_No").getValue();
    } else if (app_type === "Guarantor") {
        pan = ZDK.Page.getField("Guarantor_PAN_No").getValue();
    }
    if (constitution == null || constitution == "") {
        c_i = "I";
    } else {
        if (constitution == "Sole Proprietor") {
            c_i = "I";
        } else {
            c_i = "C";
        }
    }
    // Add_Business_Address check
    var empty_data = ["", undefined, null];
    if (ZDK.Page.getField("Do_you_have_additional_business_address").getValue() === "Yes") {
        let subform = ZDK.Page.getSubform("Add_Business_Address").getValues();
        console.log("Add_Business_Address values:", subform);
        for (let i = 0; i < subform.length; i++) {
            if (subform[i].Is_Business_Address_Rented_or_Owned === "Owned") {
                if (!empty_data.includes(subform[i].Enter_Type_of_Ownership_to_be_uploaded) && empty_data.includes(subform[i].Relationship_with_owner)) {
                    ZDK.Client.hideLoader();

                    ZDK.Client.showAlert("Please fill Relationship with Owner");
                    return false;
                } else if (!empty_data.includes(subform[i].Enter_Type_of_Ownership_to_be_uploaded) && empty_data.includes(subform[i].Upload_Ownership_Proof)) {
                    ZDK.Client.hideLoader();

                    ZDK.Client.showAlert("Please fill Upload Ownership Proof");
                    return false;
                }
            }
        }
    }
} catch (e) {
    console.log(e)
}
//Ownership Proof check ends

// debugger

//posidex API starts
try {
    var posidex_flag = ZDK.Page.getField("Posidex").getValue();
    console.log("posidex_flag:" + posidex_flag);
    if (!posidex_flag) {
        // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Validating customer details' });
        var reject_check = false;
        if (pan == "" || pan == null) {
            reject_check = true;
        }
        var loan_id = ZDK.Page.getField("Account_Name").getValue().id;
        console.log(loan_id)
        var loanapp = ZDK.Apps.CRM.Accounts.fetchById(loan_id);
        var app_id = ZDK.Page.getField("Record_No").getValue();
        var lan = ZDK.Page.getField("LAN_NO").getValue()
        // if (lan == "170000001479") {
        var spouse_name = "";
        if (ZDK.Page.getField("Spouse_First_Name").getValue() != null) {
            spouse_name = spouse_name + ZDK.Page.getField("Spouse_First_Name").getValue();
        }
        if (ZDK.Page.getField("Spouse_Middle_Name").getValue() != null) {
            spouse_name = spouse_name + " " + ZDK.Page.getField("Spouse_Middle_Name").getValue();
        }
        if (ZDK.Page.getField("Spouse_Last_Name").getValue() != null) {
            spouse_name = spouse_name + " " + ZDK.Page.getField("Spouse_Last_Name").getValue();
        }
        var father_name = "";
        if (ZDK.Page.getField("Father_s_First_Name").getValue() != null) {
            father_name = father_name + ZDK.Page.getField("Father_s_First_Name").getValue();
        }
        if (ZDK.Page.getField("Father_s_Middle_Name").getValue() != null) {
            father_name = father_name + " " + ZDK.Page.getField("Father_s_Middle_Name").getValue();
        }
        if (ZDK.Page.getField("Father_s_Last_Name").getValue() != null) {
            father_name = father_name + " " + ZDK.Page.getField("Father_s_Last_Name").getValue();
        }
        var mother_name = "";
        if (ZDK.Page.getField("Mother_s_First_Name").getValue() != null) {
            mother_name = mother_name + ZDK.Page.getField("Mother_s_First_Name").getValue();
        }
        if (ZDK.Page.getField("Mother_s_Middle_Name").getValue() != null) {
            mother_name = mother_name + " " + ZDK.Page.getField("Mother_s_Middle_Name").getValue();
        }
        if (ZDK.Page.getField("Mother_s_Last_Name").getValue() != null) {
            mother_name = mother_name + " " + ZDK.Page.getField("Mother_s_Last_Name").getValue();
        }
        var phone = "";
        var email = "";
        if (ZDK.Page.getField("Applicants_Type").getValue() == "Applicant") {
            phone = loanapp._Phone;
            email = ZDK.Page.getField("Primary_Applicant_Email").getValue()
        } else {
            phone = ZDK.Page.getField("Mobile_No").getValue()
            email = ZDK.Page.getField("Personal_Email_ID").getValue()
        }
        var custFirstName = "";
        var custmiddleName = "";
        var custlastName = "";

        if (ZDK.Page.getField("Constitution_Type1").getValue() != null && ZDK.Page.getField("Constitution_Type1").getValue() != "Sole Proprietor" && ZDK.Page.getField("Applicants_Type").getValue() == "Applicant") {
            custFirstName = ZDK.Page.getField("Entity_Name").getValue();
        }
        else if (ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue() != null && ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue() != "Sole Proprietor" && ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant") {
            custFirstName = ZDK.Page.getField("Co_Applicant_Entity_Name").getValue();
        }
        else if (ZDK.Page.getField("Guarantor_Constitution_Type").getValue() != null && ZDK.Page.getField("Guarantor_Constitution_Type").getValue() != "Sole Proprietor" && ZDK.Page.getField("Applicants_Type").getValue() == "Guarantor") {
            custFirstName = ZDK.Page.getField("Guarantor_Entity_Name").getValue()
        }
        if ((ZDK.Page.getField("Constitution_Type1").getValue() == null || ZDK.Page.getField("Constitution_Type1").getValue() == "Sole Proprietor") && ZDK.Page.getField("Applicants_Type").getValue() == "Applicant") {
            custFirstName = ZDK.Page.getField("First_Name1").getValue();
            custmiddleName = ZDK.Page.getField("Middle_Name").getValue();
            custlastName = ZDK.Page.getField("Last_Name").getValue();
        }
        else if ((ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue() == null || ZDK.Page.getField("Co_Applicant_Constitution_Type").getValue() == "Sole Proprietor") && ZDK.Page.getField("Applicants_Type").getValue() == "Co-applicant") {
            custFirstName = ZDK.Page.getField("Co_Applicant_First_Name").getValue();
            custmiddleName = ZDK.Page.getField("Co_Applicant_Middle_Name").getValue();
            custlastName = ZDK.Page.getField("Co_Applicant_Last_Name").getValue();
        }
        else if ((ZDK.Page.getField("Guarantor_Constitution_Type").getValue() == null || ZDK.Page.getField("Guarantor_Constitution_Type").getValue() == "Sole Proprietor") && ZDK.Page.getField("Applicants_Type").getValue() == "Guarantor") {
            custFirstName = ZDK.Page.getField("Guarantor_First_Name").getValue();
            custmiddleName = ZDK.Page.getField("Guarantor_Middle_Name").getValue();
            custlastName = ZDK.Page.getField("Guarantor_Last_Name").getValue();
        }
        // Sandhya - Code start - 23-01-2025-For posidex special char removal, // For junk char removal

        reg_x = /[^a-zA-Z0-9 .]/g;
        var address1 = ZDK.Page.getField("Communication_House_Flat_Shop_Unit_No").getValue();
        var address2 = ZDK.Page.getField("Communication_Address_Line1").getValue();
        var address3 = ZDK.Page.getField("Communication_Address_Line2").getValue();
        var address4 = ZDK.Page.getField("Communication_Area_of_Locality").getValue();
        if (address1 != null) {
            address1 = address1.substring(0, 199);
            address1 = address1.replace(reg_x, " ");
            address1 = address1.replace(/[^ -~]/g, ' ');
        }
        if (address2 != null) {
            address2 = address2.substring(0, 199);
            address2 = address2.replace(reg_x, " ");
            address2 = address2.replace(/[^ -~]/g, ' ');
        }
        if (address3 != null) {
            address3 = address3.substring(0, 199);
            address3 = address3.replace(reg_x, " ");
            address3 = address3.replace(/[^ -~]/g, ' ');
        }
        if (address4 != null) {
            address4 = address4.substring(0, 199);
            address4 = address4.replace(reg_x, " ");
            address4 = address4.replace(/[^ -~]/g, ' ');
        }



        // Sandhya - Code end - 23-01-2025-For posidex special char removal & replaced "address1": address1, "address2": address2, "address3": address3, "address4": address4

        //Sandhya - Code start - 07-02-2025-For posidex special char removal -KYC -CTLZ-31407

        var Voter = ZDK.Page.getField("Voter_ID_No").getValue();
        //var DL = ZDK.Page.getField("DL_NO").getValue();
        var DL = ZDK.Page.getField("Driving_License_No").getValue();
        var Passport = ZDK.Page.getField("Passport_No").getValue();
        if (Voter != null) {
            Voter = Voter.replace(/[^a-zA-Z0-9]/g, "");
        }
        if (DL != null) {
            DL = DL.replace(/[^a-zA-Z0-9]/g, "");
        }
        if (Passport != null) {
            Passport = Passport.replace(/[^a-zA-Z0-9]/g, "");
        }

        //Sandhya - Code end - 07-02-2025-For posidex special char removal -KYC  - inpayload changed "voterId": Voter ,passportNo":Passport , drivingLicense": DL

        //Sandhya -For non sole entity name special char removal in posidex-CTLZ-29419
        if (custFirstName != null) {
            custFirstName = custFirstName.replace(reg_x, " ");
        }
        console.log("kk");
        //Sandhya -For junk char removal
        var business_address1 = ZDK.Page.getField("Address").getValue();
        if (business_address1 != null) {
            business_address1 = business_address1.substring(0, 199);
            business_address1 = business_address1.replace(/[^ -~]/g, ' ');
            business_address1 = business_address1.replace(reg_x, " ");
        }
        // Sandhya - Code end - 23-01-2025-For posidex special char removal & replaced "address1": business_address1
        // console.log(business_address1)
        if (ZDK.Page.getField("Constitution_Type1").getValue() == null || ZDK.Page.getField("Constitution_Type1").getValue() == "Sole Proprietor") {
            //  var payload = { "FindCustomer": { "aadharNumber": "", "address1": address1, "address2": address2, "address3": address3, "address4": address4, "addType": "Communication", "agreementNo": "", "applicationNo": lan, "bankAccountNo": "", "birthDate": ZDK.Page.getField("Date_of_Birth").getValue(), "branch": "", "chassisNo": "", "cinNo": "", "city": ZDK.Page.getField("Communication_City").getValue(), "contactPerson": "", "corporateOrIndividual": i, "custGrpId": "", "custId": "CSEL3002665C22", "customerFirstName": custFirstName, "customerLastName": custlastName, "customerMiddleName": custmiddleName, "custRelation": "", "dateOfIncorporation": ZDK.Page.getField("Date_of_Incorporation_Inception").getValue(), "dinNo": "", "drivingLicense": DL, "email": email, "engineNo": "", "fatherName": father_name, "gender": ZDK.Page.getField("Gender").getValue(), "leadId": "", "loanAmount": "", "maritalStatus": ZDK.Page.getField("Marital_Status").getValue(), "micrCode": "", "motherName": mother_name, "pan": pan, "partyType": "", "passportNo": Passport, "password": "uh85Snm/1Ew=", "phoneNo": phone, "pinCode": ZDK.Page.getField("CA_Pincode").getValue().name, "postOfficeUID": "", "product": "", "rationcardNo": "", "requestId": reqid, "serviceTaxCode": "", "sourceSystemName": "FIN", "spouseName": spouse_name, "state": ZDK.Page.getField("Communication_State_UT").getValue(), "stdIsdCode": "", "tenure": "", "tinNumber": "", "ucic": "", "userId": "uh85Snm/1Ew=", "vehicleRegNo": "", "voterId": Voter } };
            console.log()

            var payload = {"Request":{"RequestId":reqid,"SourceSystemName":"FIN","UserName":"Admin","SourceAuthenticationToken":"posidex","SourceCustomerID":"10012","CustomerType":i,"SubCustomerType":i,"MatchingRuleProfile":"4","Demographics":{"CustomerFirstName":custFirstName,"CustomerMiddleName":custlastName,"CustomerLastName":custmiddleName,"MotherName":mother_name,"FatherName":father_name,"SpouseName":spouse_name,"Nationality":"","MaritalStatus":ZDK.Page.getField("Marital_Status").getValue(),"Gender":ZDK.Page.getField("Gender").getValue(),"DOB":ZDK.Page.getField("Date_of_Birth").getValue(),"DOI":ZDK.Page.getField("Date_of_Incorporation_Inception").getValue(),"PanNo":pan,"VoterId":Voter,"PassportNo":Passport,"DrivingLicense":DL,"UID":"","GSTIN":"","CKYCID":"","TanNo":"","DinNo":"","CinNo":"","ServiceTaxCode":"","ProprietorName":"","RegistrationCertificate":"","VerificationFlag":"Y","CreditFlag":"Y"},"ACE":[{"AddressType":"Communication","Address1":address1,"Address2":address2,"Address3":address3,"Address4":address4,"City":ZDK.Page.getField("Communication_City").getValue(),"State":ZDK.Page.getField("Communication_State_UT").getValue(),"Pincode":ZDK.Page.getField("CA_Pincode").getValue().name,"PhoneNo1":phone,"PhoneNo2":"","Email":email,"EmailType":""}]}};

        } else {
            if (empty_data.includes(custFirstName)) {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert("Cannot Find Entity Name");
                return false;
            }
            console.log("kk"+business_address1);
            // var payload = { "FindCustomer": { "aadharNumber": "", "address1": business_address1, "address2": "", "address3": "", "address4": "", "addType": "Business", "agreementNo": "", "applicationNo": lan, "bankAccountNo": "", "birthDate": "", "branch": "", "chassisNo": "", "cinNo": "", "city": "", "contactPerson": "", "corporateOrIndividual": i, "custGrpId": "", "custId": "CSEL3002665C22", "customerFirstName": custFirstName, "customerLastName": "", "customerMiddleName": "", "custRelation": "", "dateOfIncorporation": ZDK.Page.getField("Date_of_Incorporation_Inception").getValue(), "dinNo": "", "drivingLicense": "", "email": email, "engineNo": "", "fatherName": father_name, "gender": "", "leadId": "", "loanAmount": "", "maritalStatus": "", "micrCode": "", "motherName": "", "pan": pan, "partyType": "", "passportNo": "", "password": "uh85Snm/1Ew=", "phoneNo": phone, "pinCode": ZDK.Page.getField("BA_Pincode").getValue().name, "postOfficeUID": "", "product": "", "rationcardNo": "", "requestId": reqid, "serviceTaxCode": "", "sourceSystemName": "FIN", "spouseName": "", "state": ZDK.Page.getField("BA_State").getValue(), "stdIsdCode": "", "tenure": "", "tinNumber": "", "ucic": "", "userId": "uh85Snm/1Ew=", "vehicleRegNo": "", "voterId": "" } };

            var payload = {"Request":{"RequestId":reqid,"SourceSystemName":"FIN","UserName":"Admin","SourceAuthenticationToken":"posidex","SourceCustomerID":"10012","CustomerType":i,"SubCustomerType":i,"MatchingRuleProfile":"4","Demographics":{"CustomerFirstName":custFirstName,"CustomerMiddleName":"","CustomerLastName":"","MotherName":"","FatherName":father_name,"SpouseName":"","Nationality":"","MaritalStatus":"","Gender":"","DOB":"","DOI":ZDK.Page.getField("Date_of_Incorporation_Inception").getValue(),"PanNo":pan,"VoterId":"","PassportNo":"","DrivingLicense":"","UID":"","GSTIN":"","CKYCID":"","TanNo":"","DinNo":"","CinNo":"","ServiceTaxCode":"","ProprietorName":"","RegistrationCertificate":"","VerificationFlag":"Y","CreditFlag":"Y"},"ACE":[{"AddressType":"Business","Address1":business_address1,"Address2":"","Address3":"","Address4":"","City":"","State":ZDK.Page.getField("BA_State").getValue(),"Pincode":ZDK.Page.getField("BA_Pincode").getValue().name,"PhoneNo1":phone,"PhoneNo2":"","Email":email,"EmailType":""}]}};
        }

       // debugger
        var response_posidex = ZDK.Apps.CRM.Functions.execute("Posidex_API", { pan_number: pan, C_I: c_i, branch: loanapp._Source_Branch, constitution_type: constitution, loan_id: loan_id, applicant_id: app_id, app_no: lan, payload: encodeURIComponent(JSON.stringify(payload)), reject_check: reject_check, app_type: ZDK.Page.getField("Applicants_Type").getValue() });
        console.log(response_posidex);
        // if (ZDK.Page.getField("LAN_NO").getValue() == "170000004101") {
        //     return false;
        // }
        var response_posidex_json = JSON.parse(response_posidex._details.output);
        console.log(response_posidex_json);
        // debugger
        if (response_posidex_json.error) {
            if (response_posidex_json.Rejected) {
                // debugger
                ZDK.Page.getField("Posidex").setValue(true);
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert(response_posidex_json.message);
                // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                //New code Start --------------------------------
                try {
                    var param_map = { "parameters": parameters };

                    var param_map_str = JSON.stringify(param_map);

                    rest_param = { "triggered_from": "Applicants.onBeforeSave.sherlock.PUT1", "param_map": encodeURI(param_map_str) }
                    headers = {};

                    var response1 = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Applicant", rest_param);

                    var current_data = response1._details.output;
                    console.log(current_data)
                    var convert_data = JSON.parse(current_data);

                    if (convert_data.error_message == "mismatch id") {
                        console.log("system failed");

                    }
                    else if (response1._code == "INVALID_DATA") {
                        console.log("system failed")
                    }
                    else if (convert_data.status == "success") {
                        var response = convert_data.Data;
                    }
                    else if (convert_data.status == "failed") {
                        cosole.log("function failed")
                    }
                }
                catch (e) {
                    console.log(e)
                }
                //New code End --------------------------------
                console.log("response", response)
                // ZDK.Client.hideLoader();
                return true;
            } else {
                ZDK.Page.getField("Posidex").setValue(false);
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert(response_posidex_json.message);
                return false;
            }
        } else {
            ZDK.Page.getField("Posidex").setValue(true);
        }
    }
} catch (e) {
    console.log(e)
}
//posidex API ends

// if ($Page.record_id == "564272000107504834")
// {
//     return false;
// }

ZDK.Client.hideLoader();
