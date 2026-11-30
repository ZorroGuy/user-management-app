// year of experience calculation - start
function getTotalYearOfExperienc(props) {
    let registrationDate = new Date(props?.dateOfRegistration);
    let currentDate = new Date();

    let totalMonths =
        (currentDate.getFullYear() - registrationDate.getFullYear()) * 12 +
        (currentDate.getMonth() - registrationDate.getMonth());

    if (currentDate.getDate() < registrationDate.getDate()) {
        totalMonths--;
    }

    let yearsOfExperience = Math.floor(totalMonths / 12);
    let monthsOfExperience = totalMonths % 12;
    return `${yearsOfExperience}.${monthsOfExperience}`
}
// year of experience calculation - end
console.log("field_name:" + field_name);
// console.log("Employment Details>>Employment Details>>Edit Page (Wizard)>Standard>>onChange");
var empty_data = ["", null, undefined];

var loanid = ZDK.Page.getField("Loan_Application");
var appid = ZDK.Page.getField("Applicant_details");

function getNameMatchScore(actualName) {
    try {
        // actualName -> name from profession api response

        if (ZDK.Page.getField('Name_Match_PAN_name_vs_Above_Name')) {
            ZDK.Page.getField('Name_Match_PAN_name_vs_Above_Name').setValue("");
        }
        if (actualName != "" && actualName != null) {
            var param_map = { "app_id": appid.getValue().id };
            var param_map_str = JSON.stringify(param_map);
            rest_param = { "triggered_from": "Employmen_Details.Edit.onChange.BL_Mobile_Number_Validation.POST", "param_map": encodeURI(param_map_str) }
            headers = {};

            var response = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Employment_Details", rest_param);

            var current_data = response._details.output;

            var convert_data = JSON.parse(current_data);

            if (convert_data.error_message == "Empty Response") {
                console.log(convert_data.error_message);
            }
            else if (response._code == "INVALID_DATA") {
                console.log("system failed")
            }

            else if (convert_data.status == "failed") {
                console.log("Function failed")
            }
            else if (convert_data.status == "success") {
                Applicants_Type = convert_data.Applicants_Type;
                Full_Name = convert_data.Full_Name;
                Co_Applicant_Name = convert_data.Co_Applicant_Name;
                Guarantor_Name = convert_data.Guarantor_Name;
            }

            if (convert_data.status == "success") {
                var contactName = "";

                if (Applicants_Type != null) {
                    if (Applicants_Type == "Applicant") {
                        contactName = Full_Name;
                    }
                    if (Applicants_Type == "Co-applicant") {
                        contactName = Co_Applicant_Name;
                    }
                    if (Applicants_Type == "Guarantor") {
                        contactName = Guarantor_Name;
                    }
                }
            }


            if (contactName != null && actualName != null) {
                // convert to CF
                var logger = {};
                var userid = ($Crm.user).id;
                logger.API_triggered_user = { "id": userid };
                var app_no = ZDK.Page.getField("Name").getValue();
                logger.API = "Name Match";
                logger.Name = "Name Match";
                logger.Loan_Application = { "id": loanid.getValue().id };
                logger.Loan_Application_ID = loanid.getValue().id;
                logger.Applicant_ID = appid.getValue().id;
                logger.Applicant = { "id": appid.getValue().id };
                logger.Request_Time = new Date().toLocaleString();
                // logger.Request_Time = new Date().toLocaleString();
                logger.Application_Number = app_no

                var details = { "actual_name": actualName, "alternate_name": contactName, "type": "individual", "preset": "s", "allow_partial_match": true, "suppress_reorder_penalty": true };
                var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/NAMESIMILARITY/actions/execute" }
                var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });

                // convert to CF


                try {
                    response = JSON.parse(response.details.output);
                    var responseobj = response.data.result;

                    var scoreField = ZDK.Page.getField('Name_Match_PAN_name_vs_Above_Name');
                    scoreField.setValue(Math.round((responseobj.score) * 100).toString());
                    scoreField.setReadOnly(true);
                } catch (e) {
                    console.log("catch at 22-08-2024-02-45PM:", e);
                }

            }
        }
    } catch (e) {
        console.log("catch:", e);
    }
}

if (field_name == "Annual_Household_Income") {
    console.log("inside Annual_Household_Income ");

    if (ZDK.Page.getField("Annual_Household_Income").getValue() == "Upto 3lakhs") {
        ZDK.Client.showAlert(
            '1) The annual household income value selected as up to 3 lakhs for the primary applicant.\n Hence, the case cannot proceed.\n' +
            '2) Kindly recheck the value of family "Annual Household Income" (i.e., the total of the \n applicant\'s annual income, spouse\'s annual income, and unmarried children\'s annual income).\n' +
            '3) If value is wrong, then correct the “Annual Household Income” and then continue the \n journey.\n' +
            '4) If value is correct, then Please drop the case and cannot proceed further.'
        );
        ZDK.Page.getField("Annual_Household_Income").setValue("");
    }
}
if (field_name === "Company_Category") {
    console.log("inside Company_Category ");
    ZDK.Page.getField("Government_Type").setValue("-None-");
    ZDK.Page.getField("Employer_s_Name").setValue(null);
    ZDK.Page.getField("Employer_name").setValue(null);

    var cat = ZDK.Page.getField("Company_Category").getValue()
    if (cat === "Government") {
        ZDK.Page.getField("Category").setValue("A");
    }
}

if (field_name == "Monthly_Salary") {
    try {
        if (field_name == "Monthly_Salary") {
            console.log("inside Monthly_Salary ");
            var getMonthly_salary = ZDK.Page.getField("Monthly_Salary");
            if (getMonthly_salary.getValue() != null) {
                if (getMonthly_salary.getValue() < 0) {
                    getMonthly_salary.showError("Please Enter a Correct Value..!");
                }
            }
        }
    } catch (e) {

    }
}
if (field_name == "Do_you_want_to_add_which_type_of_phone") {
    console.log("inside Do_you_want_to_add_which_type_of_phone ");
    if (ZDK.Page.getField("Do_you_want_to_add_which_type_of_phone").getValue() == "Landline") {
        if (ZDK.Page.getField("Business_Mobile_Number").getValue() != null && ZDK.Page.getField("Business_Mobile_Number").getValue() != "") {
            empty_data
            var btn = ZDK.Page.getButton("Proceed to Widget");
            if (!empty_data.includes(btn)) {
                btn.enable();
            }
            ZDK.Page.getField("Business_Mobile_Number").setValue(null);
            ZDK.Page.getField("Subscriber_Status2").setValue(false);

        }
    }
}

if (field_name == "Business_Mobile_Number") {
    console.log("inside Business_Mobile_Number ");
    let Business_Mobile_Number = ZDK.Page.getField("Business_Mobile_Number");
    var btn = ZDK.Page.getButton("Proceed to Widget");
    let value1 = Business_Mobile_Number.getValue();
    var re = /^(\d{3})[- ]?(\d{3})[- ]?(\d{4})$/
    if (!re.test(value1) && value1 != "") {
        if (!empty_data.includes(btn)) {
            btn.disable();
        }
        ZDK.Page.getField("Subscriber_Status2").setValue(false);
        Business_Mobile_Number.showError("Enter Valid Mobile Number");
    }
    else if (value1 != "") {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });

        var userid = ($Crm.user).id;
        var loanid = ZDK.Page.getField("Loan_Application");
        var appid = ZDK.Page.getField("Applicant_details");
        var phone_val = ZDK.Page.getField("Business_Mobile_Number").getValue();

        if (!empty_data.includes(btn)) {
            btn.enable();
        }
        var logger = {};
        logger.API_triggered_user = { "id": userid }

        logger.API = "Mobile Authentication (without OTP)";
        logger.Name = "Mobile Authentication (without OTP) Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        logger.Application_Number = ZDK.Page.getField("Name").getValue();
        logger.Request_Time = new Date().toLocaleString();
        var details = { "country_code": "91", "mobile": phone_val };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/MOBILE/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        console.log(response)
        response = JSON.parse(response._details.output)
        console.log(response)
        if (response.data.execution_status != "failed") {
            var responseobj = response.data.result

            var consumername = ZDK.Page.getField('Subscriber_Status');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.subscriber_status);
            if (responseobj.subscriber_status === "CONNECTED") {
                ZDK.Page.getField("Subscriber_Status2").setValue(true);
            } else {
                ZDK.Page.getField("Subscriber_Status2").setValue(false);

            }
            var consumername = ZDK.Page.getField('Country_Name');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.current_service_provider.country_name);
            var consumername = ZDK.Page.getField('Is_Ported');
            consumername.setReadOnly(true);
            if (responseobj.is_ported) {
                consumername.setValue("Yes");
            }
            else {
                consumername.setValue("No");
            }
            var consumername = ZDK.Page.getField('Network_Name');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.current_service_provider.network_name);
            var consumername = ZDK.Page.getField('Connection_type');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.connection_type);
        } else {
            ZDK.Client.hideLoader();
            // ZDK.Client.showAlert("Telephone API failed ");
            var status_msg = response.data.result.error_message;
            if (status_msg != "") {
                ZDK.Client.showAlert("Telephone API failed Due To " + status_msg);
            } else {
                ZDK.Client.showAlert("Telephone API failed");
            }

        }
        ZDK.Client.hideLoader();

    }
}

if (field_name === "ICSI_membership_number") {

    console.log("inside ICSI_membership_number ");
    var icsi = ZDK.Page.getField('ICSI_membership_number');
    var icsi_val = icsi.getValue();
    var loanid = ZDK.Page.getField("Loan_Application");
    var appid = ZDK.Page.getField("Applicant_details");



    if (icsi_val) {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var userid = ($Crm.user).id;
        console.log(userid)

        var logger = {};
        logger.API_triggered_user = { "id": userid }
        var app_no = ZDK.Page.getField("Name").getValue();
        logger.API = "ICSI";
        logger.Name = "ICSI API Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        logger.Applicant_ID = appid.getValue().id
        logger.Request_Time = new Date().toLocaleString();
        // logger.Request_Time = new Date().toLocaleString();
        logger.Application_Number = app_no
        var details = { "membership_no": icsi_val };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/ICSIMEMBERSHIP/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        response = JSON.parse(response.details.output)

        console.log(response)
        var resp = response.data.result
        if (!resp.hasOwnProperty('error_code')) {
            if (response) {
                var name_val = ZDK.Page.getField('Name1');

                //name_val.setReadOnly(true);
                response = response.data.result.icsi_details[0]
                name_val.setValue(response.member_name);
                if (name_val != null) {
                    name_val.setReadOnly(true);
                    ZDK.Page.getField("Professional_Verification_Yes_No").setReadOnly(true);
                }
                var check = ZDK.Page.getField('Professional_Verification_Yes_No');
                // check.setReadOnly(true);
                check.setValue("Yes");
                ZDK.Page.getField("Registered_Employer_Organization_of_the_member").setValue(response.organization)
                ZDK.Page.getField("Status_under_Benevolent_Membership").setValue(response.benevolent_member)
                ZDK.Page.getField("Current_Designation_of_the_Member_with_the_Employe").setValue(response.designation)
                ZDK.Page.getField("Registered_landline_number_of_the_member").setValue(response.phone)
                ZDK.Page.getField("Registered_City_of_the_Member").setValue(response.city)
                ZDK.Page.getField("Registration_Number_of_Certificate_of_Practice").setValue(response.cp_number)
                ZDK.Page.getField("Address_CS").setValue(response.address)
                ZDK.Page.getField("Mobile_Number_CS").setValue(response.mobile)
                ZDK.Page.getField("Email_Id").setValue(response.email)
                ZDK.Page.getField("Member_name").setValue(response.member_name)
                ZDK.Page.getField("Membership_Number").setValue(response.membership_number)
                ZDK.Client.hideLoader();
                var actualName = response.member_name;
                if (name_val != "" && name_val != null) {
                    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                    getNameMatchScore(actualName);
                    ZDK.Client.hideLoader();
                }
            }
        } else {
            var check = ZDK.Page.getField('Professional_Verification_Yes_No');
            //check.setReadOnly(true);
            check.setValue("No");
            ZDK.Client.hideLoader();
            //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj
            var Error_Message = (resp.error_code == 103 ? "No records found for the given ID or combination of inputs." : resp.error_code == 102 ? "Entered input is invalid. Please check the entered data." : resp.error_code == 503 ? "The source for authentication is down for maintenance or inaccessible.Please try again later." : "No records found for the given ID or combination of inputs.");
            ZDK.Client.showAlert(Error_Message);
            ZDK.Page.getField('ICSI_membership_number').setValue("");
            //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj

        }


    }
}
if (field_name === "ICWAI_membership_number") {
    console.log("inside ICWAI_membership_number ");
    var icwai = ZDK.Page.getField('ICWAI_membership_number');
    var icwai_val = icwai.getValue();
    var loanid = ZDK.Page.getField("Loan_Application");
    var appid = ZDK.Page.getField("Applicant_details");

    if (icwai_val) {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var userid = ($Crm.user).id;
        console.log(userid)

        var logger = {};
        logger.API_triggered_user = { "id": userid }
        logger.API = "ICWAI";
        logger.Name = "ICWAI API Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        logger.Applicant_ID = appid.getValue().id
        var app_no = ZDK.Page.getField("Name").getValue();
        logger.Application_Number = app_no;
        logger.Request_Time = new Date().toLocaleString();
        var details = { "membership_no": icwai_val };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/ICWAIMEMBERSHIP/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        response = JSON.parse(response.details.output)

        console.log(response)
        if (response) {
            response = response.data.result
            if (!response.hasOwnProperty('error_code')) {
                var first = ZDK.Page.getField('CMA_First_name');
                first.setValue(response.first_name);
                if (first.getValue() != "") {
                    first.setReadOnly(true);
                }
                var middle = ZDK.Page.getField('CMA_Middle_name');

                middle.setValue(response.middle_name);
                if (middle.getValue() != "") {
                    middle.setReadOnly(true);
                }
                var last = ZDK.Page.getField('CMA_Last_Name');

                last.setValue(response.sur_name);
                if (last.getValue() != "") {
                    last.setReadOnly(true);
                }
                var check = ZDK.Page.getField('Professional_Verification_Yes_No');
                check.setReadOnly(true);
                check.setValue("Yes");
                ZDK.Page.getField("Membership_Date").setValue(response.membership_date)
                ZDK.Page.getField("Chapter_of_ICWAI").setValue(response.chapter)
                ZDK.Page.getField("Retirement_status_Y_N").setValue(response.retired)
                ZDK.Page.getField("Date_of_Birth_ICWAI").setValue(response.dob)
                ZDK.Page.getField("Middle_name").setValue(response.middle_name)
                ZDK.Page.getField("Name_of_the_ICWAI_Firm_associated_with_the_Member").setValue(response.prot_firm_name)
                ZDK.Page.getField("Membership_Expiry_Date").setValue(response.valid_up_date)
                ZDK.Page.getField("Category_of_Member").setValue(response.member_category)
                ZDK.Page.getField("Effective_date_of_Membership").setValue(response.effective_date)
                ZDK.Page.getField("First_name_of_the_Member").setValue(response.first_name)
                ZDK.Page.getField("Surname_Last_name_of_the_Member").setValue(response.sur_name)
                ZDK.Page.getField("Region_of_Membership").setValue(response.member_region)
                ZDK.Page.getField("Name_of_the_current_employer_of_the_Member").setValue(response.current_employer)
                ZDK.Page.getField("Effective_date_of_the_Firm_Association").setValue(response.firm_effective_date)
                ZDK.Page.getField("Date_of_cancellation_of_membership").setValue(response.cancellation_date);
                // getNameMatchScore
                try {
                    let full_name = "";
                    if (!empty_data.includes(response.first_name)) {
                        full_name = response.first_name;
                    }
                    if (!empty_data.includes(response.middle_name)) {
                        if (!empty_data.includes(full_name)) {
                            full_name = full_name + " " + response.middle_name;
                        } else {
                            full_name = response.middle_name;
                        }
                    }
                    if (!empty_data.includes(response.sur_name)) {
                        if (!empty_data.includes(full_name)) {
                            full_name = full_name + " " + response.sur_name;
                        } else {
                            full_name = response.sur_name;
                        }
                    }
                    getNameMatchScore(full_name);
                } catch (e) {
                    console.log("catch:", e);
                }
                // getNameMatchScore

            } else {
                var check = ZDK.Page.getField('Professional_Verification_Yes_No');
                //check.setReadOnly(true);
                check.setValue("No");
                ZDK.Client.hideLoader();
                //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj
                var Error_Message = (response.error_code == 103 ? "No records found for the given ID or combination of inputs." : response.error_code == 102 ? "Entered input is invalid. Please check the entered data." : response.error_code == 503 ? "The source for authentication is down for maintenance or inaccessible.Please try again later." : "No records found for the given ID or combination of inputs.");
                ZDK.Client.showAlert(Error_Message);
                ZDK.Page.getField('ICWAI_membership_number').setValue("");
                //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj

            }
        }
        ZDK.Client.hideLoader();
    }
}

if (field_name === "Name_of_Council" || field_name === "Year_of_Registration1") {
    console.log("inside Name_of_Council || Year_of_Registration1");

    var reg = ZDK.Page.getField('Registration_Number');
    var reg_val = reg.getValue();
    var year = ZDK.Page.getField('Year_of_Registration1');
    var year_val = year.getValue();
    var council = ZDK.Page.getField('Name_of_Council');
    var council_val = council.getValue();
    var loanid = ZDK.Page.getField("Loan_Application");
    var appid = ZDK.Page.getField("Applicant_details");


    console.log(council_val);

    if (reg_val && year_val && council_val) {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var userid = ($Crm.user).id;
        console.log(userid)

        var logger = {};
        logger.API_triggered_user = { "id": userid }
        logger.API = "NMC";
        logger.Name = "NMC API Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        logger.Applicant_ID = appid.getValue().id
        var app_no = ZDK.Page.getField("Name").getValue();
        logger.Application_Number = app_no;
        logger.Request_Time = new Date().toLocaleString();


        var details = { "registration_no": reg_val, "year_of_reg": year_val, "medical_council": council_val, "consent": "Y" };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/NMCMEMBERSHIP/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        console.log(response)
        //console.log(response)


        response = JSON.parse(response._details.output)
        console.log(response)
        var responseobj = response.data.result
        if (response.data.execution_status != "failed") {
            console.log(responseobj)

            if (responseobj) {
                if (!responseobj.hasOwnProperty('error_code')) {
                    var name1 = ZDK.Page.getField('Name1');
                    name1.setReadOnly(true);
                    name1.setValue(responseobj.name);
                    var quali = ZDK.Page.getField('PL_SEP_Qualification');
                    quali.setReadOnly(true);
                    quali.setValue(responseobj.qualification.qualification);
                    ZDK.Page.getField('Doctor_ID').setValue(responseobj.doctor_id)
                    ZDK.Page.getField('Additional_Address').setValue(responseobj.additional_addresses)
                    ZDK.Page.getField('Category_of_Registration').setValue(responseobj.category)
                    ZDK.Page.getField('Registered_Address_of_the_Doctor').setValue(responseobj.address)
                    ZDK.Page.getField('Date_of_Birth').setValue(responseobj.date_of_birth)
                    var reg_date = responseobj.date_of_registration;
                    if (responseobj.date_of_registration != null) {
                        if (responseobj.date_of_registration.includes("-")) {
                            reg_date = reg_date.replaceAll("-", "/");
                        }
                    }
                    // ZDK.Page.getField('Date_of_Registration').setValue(responseobj.date_of_registration)
                    ZDK.Page.getField('Date_of_Registration').setValue(reg_date)
                    ZDK.Page.getField('First_name').setValue(responseobj.first_name)
                    ZDK.Page.getField('Is_Newly_registered_Doctor').setValue(responseobj.is_newly_registered_doctor)
                    ZDK.Page.getField('Degree_of_Qualification').setValue(responseobj.qualification.qualification)
                    ZDK.Page.getField('Qualification_year').setValue(responseobj.qualification.qualification_year)
                    ZDK.Page.getField('University').setValue(responseobj.qualification.university)
                    ZDK.Page.getField('College').setValue(responseobj.qualification.college)
                    ZDK.Page.getField('Status_of_removal_from_Membership_Register').setValue(responseobj.removed_status)
                    ZDK.Page.getField('Membership_restoration_date').setValue(responseobj.restored_on)
                    ZDK.Page.getField('Status_of_membership_restoration').setValue(responseobj.restored_status)
                    ZDK.Page.getField('State_Medical_Council').setValue(responseobj.state_medical_council)
                    ZDK.Page.getField('Whether_Doctor_is_Blacklisted').setValue(responseobj.is_blacklisted_doctor)
                    if (responseobj.suspensions.length > 0) {
                        ZDK.Page.getField('Suspension_Date').setValue(responseobj.suspensions[0].suspension_date)
                        ZDK.Page.getField('Restoration_Date').setValue(responseobj.suspensions[0].restoration_date)
                        ZDK.Page.getField('Remarks').setValue(responseobj.suspensions[0].remarks)
                    }

                    var check = ZDK.Page.getField('Professional_Verification_Yes_No');
                    check.setReadOnly(true);
                    check.setValue("Yes");
                    // year of experience calculation - start
                    // ZDK.Page.getField("No_of_years").setVisibility(false)
                    // ZDK.Page.getField("No_of_months").setVisibility(false)
                    // ZDK.Page.getField('Overall_Professional_Experience_In_years').setValue(getTotalYearOfExperienc(responseobj))
                    // year of experience calculation - end
                    // getNameMatchScore
                    getNameMatchScore(responseobj.name);
                    // getNameMatchScore
                    if (ZDK.Page.getButton("Proceed to Widget")) {
                        ZDK.Page.getButton("Proceed to Widget").enable();
                    }
                } else {
                    var check = ZDK.Page.getField('Professional_Verification_Yes_No');
                    check.setReadOnly(true);
                    check.setValue("No");
                    ZDK.Page.getField('Name1').setValue("");
                    ZDK.Page.getField('PL_SEP_Qualification').setValue("");
                    ZDK.Page.getField('Doctor_ID').setValue("")
                    ZDK.Page.getField('Additional_Address').setValue("")
                    ZDK.Page.getField('Category_of_Registration').setValue("")
                    ZDK.Page.getField('Registered_Address_of_the_Doctor').setValue("")
                    ZDK.Page.getField('Date_of_Birth').setValue(null)
                    ZDK.Page.getField('Date_of_Registration').setValue(null)
                    ZDK.Page.getField('First_name').setValue("")
                    ZDK.Page.getField('Is_Newly_registered_Doctor').setValue("")
                    ZDK.Page.getField('Degree_of_Qualification').setValue("")
                    ZDK.Page.getField('Qualification_year').setValue(null)
                    ZDK.Page.getField('University').setValue("")
                    ZDK.Page.getField('College').setValue("")
                    ZDK.Page.getField('Status_of_removal_from_Membership_Register').setValue("")
                    ZDK.Page.getField('Membership_restoration_date').setValue(null)
                    ZDK.Page.getField('Status_of_membership_restoration').setValue("")
                    ZDK.Page.getField('State_Medical_Council').setValue("")
                    ZDK.Page.getField('Whether_Doctor_is_Blacklisted').setValue("")
                    ZDK.Page.getField('Suspension_Date').setValue(null)
                    ZDK.Page.getField('Restoration_Date').setValue(null)
                    ZDK.Page.getField('Remarks').setValue("")
                    // ZDK.Page.getField("No_of_years").setVisibility(true)
                    // ZDK.Page.getField("No_of_months").setVisibility(true)
                    // ZDK.Page.getButton("Proceed to Widget").disable();
                    ZDK.Client.hideLoader();
                    //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj
                    var Error_Message = (responseobj.error_code == 103 ? "No records found for the given ID or combination of inputs." : responseobj.error_code == 102 ? "Entered input is invalid. Please check the entered data." : responseobj.error_code == 503 ? "The source for authentication is down for maintenance or inaccessible.Please try again later." : "No records found for the given ID or combination of inputs.");
                    ZDK.Client.showAlert(Error_Message);
                    //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj

                }
            }
        } else {
            var check = ZDK.Page.getField('Professional_Verification_Yes_No');
            check.setReadOnly(true);
            check.setValue("No");
            ZDK.Page.getField('Name1').setValue("");
            ZDK.Page.getField('PL_SEP_Qualification').setValue("");
            ZDK.Page.getField('Doctor_ID').setValue("")
            ZDK.Page.getField('Additional_Address').setValue("")
            ZDK.Page.getField('Category_of_Registration').setValue("")
            ZDK.Page.getField('Registered_Address_of_the_Doctor').setValue("")
            ZDK.Page.getField('Date_of_Birth').setValue(null)
            ZDK.Page.getField('Date_of_Registration').setValue(null)
            ZDK.Page.getField('First_name').setValue("")
            ZDK.Page.getField('Is_Newly_registered_Doctor').setValue("")
            ZDK.Page.getField('Degree_of_Qualification').setValue("")
            ZDK.Page.getField('Qualification_year').setValue(null)
            ZDK.Page.getField('University').setValue("")
            ZDK.Page.getField('College').setValue("")
            ZDK.Page.getField('Status_of_removal_from_Membership_Register').setValue("")
            ZDK.Page.getField('Membership_restoration_date').setValue(null)
            ZDK.Page.getField('Status_of_membership_restoration').setValue("")
            ZDK.Page.getField('State_Medical_Council').setValue("")
            ZDK.Page.getField('Whether_Doctor_is_Blacklisted').setValue("")
            ZDK.Page.getField('Suspension_Date').setValue(null)
            ZDK.Page.getField('Restoration_Date').setValue(null)
            ZDK.Page.getField('Remarks').setValue("")
            // ZDK.Page.getButton("Proceed to Widget").disable();
            ZDK.Client.hideLoader();
            //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj
            var Error_Message = (responseobj.error_code == 103 ? "No records found for the given ID or combination of inputs." : responseobj.error_code == 102 ? "Entered input is invalid. Please check the entered data." : responseobj.error_code == 503 ? "The source for authentication is down for maintenance or inaccessible.Please try again later." : "No records found for the given ID or combination of inputs.");
            ZDK.Client.showAlert(Error_Message);
            //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj

        }


        ZDK.Client.hideLoader();

    }
}



if (field_name === "CA_membership_number") {
    console.log("inside CA_membership_number");



    var ca = ZDK.Page.getField('CA_membership_number');
    var ca_val = ca.getValue();
    var loanid = ZDK.Page.getField("Loan_Application");
    var appid = ZDK.Page.getField("Applicant_details");
    var ca_rgx = /^[0-9]{6}$/;



    if (ca_val.match(ca_rgx)) {
        //  var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        // buttonObj.enable();

        if (ca_val) {
            var userid = ($Crm.user).id;
            console.log(userid)
            ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
            var logger = {};
            logger.API_triggered_user = { "id": userid }
            logger.API = "CA";
            logger.Name = "CA API Response"
            logger.Loan_Application = { "id": loanid.getValue().id }
            console.log(loanid.getValue().id)
            logger.Loan_Application_ID = loanid.getValue().id
            logger.Applicant_ID = appid.getValue().id
            var app_no = ZDK.Page.getField("Name").getValue();
            logger.Application_Number = app_no;
            logger.Request_Time = new Date().toLocaleString();

            var details = { "membership_no": ca_val };
            details = JSON.stringify(details)
            logger = JSON.stringify(logger)
            var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/CAMEMBERSHIP/actions/execute" }
            var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
            console.log(response)


            console.log(response)
            response = JSON.parse(response._details.output)
            // if (response.data.execution_status === "executed") {
            var responseobj = response.data.result
            if (!responseobj.hasOwnProperty('error_code')) {
                var name_val = ZDK.Page.getField('Name1');
                console.log(responseobj.name);
                name_val.setValue(responseobj.name);
                if (name_val != null) {
                    name_val.setReadOnly(true);
                    ZDK.Page.getField("COP").setReadOnly(true);
                    ZDK.Page.getField("Professional_Verification_Yes_No").setReadOnly(true);
                }
                var cop = ZDK.Page.getField('COP');
                cop.setValue(responseobj.cop_status);
                // cop.setReadOnly(true);
                var check = ZDK.Page.getField('Professional_Verification_Yes_No');
                check.setValue("Yes");
                ZDK.Page.getField("Holding_status_for_Certificate_of_Practice").setValue(responseobj.cop_status)
                ZDK.Page.getField("Registered_address_of_the_Member").setValue(responseobj.address)
                ZDK.Page.getField("Year_of_qualification").setValue(responseobj.associate_year)
                ZDK.Page.getField("Primary_qualification_of_the_member").setValue(responseobj.qualification)
                ZDK.Page.getField("Year_of_Qualification_as_a_Fellow_Member").setValue(responseobj.fellow_year)
                ZDK.Page.getField("Status_of_the_Membership").setValue(responseobj.member_status)
                ZDK.Page.getField("Mobile_Number_CA").setValue(responseobj.mobile_no)
                ZDK.Page.getField("Email_Id_CA").setValue(responseobj.email);
                // getNameMatchScore
                getNameMatchScore(responseobj.name);
                // getNameMatchScore

                //check.setReadOnly(true);
                ZDK.Client.hideLoader();
            } else {
                ZDK.Client.hideLoader();
                //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj
                var Error_Message = (responseobj.error_code == 103 ? "No records found for the given ID or combination of inputs." : responseobj.error_code == 102 ? "Entered input is invalid. Please check the entered data." : responseobj.error_code == 503 ? "The source for authentication is down for maintenance or inaccessible.Please try again later." : "No records found for the given ID or combination of inputs.");
                ZDK.Client.showAlert(Error_Message);
                ZDK.Page.getField('CA_membership_number').setValue("");
                //CTLZ-33547 - >    ENHANCEMENT | VALIDATION MESSAGE - CA/CMS/CS - API FAILED WITH INVALID INPUTS -- Updated my Muthuraj
            }

        }
    }
    else {
        var name_val = ZDK.Page.getField('Name1');
        name_val.setReadOnly(false);
        name_val.setValue('');
        var cop = ZDK.Page.getField('COP');
        cop.setReadOnly(false);
        cop.setValue('');

        ca.showError("Please enter a valid CA membership number");
    }
}
if (field_name === "Years_at_Business_Address" || field_name === "Months_at_Business_Address" || field_name === "Overall_Professional_Experience_In_years") {
    try {
        var Yearsatbusiaddr = ZDK.Page.getField("Years_at_Business_Address");
        var monthatbussaddr = ZDK.Page.getField("Months_at_Business_Address");
        var OverallProExp = ZDK.Page.getField("Overall_Professional_Experience_In_years");


        // var getyeasvalue = Yearsatbusiaddr.getValue();
        var getmonthvalue = monthatbussaddr.getValue();
        var getoverallprofexpvalue = OverallProExp.getValue();


        // console.log(getyeasvalue, getmonthvalue, getoverallprofexpvalue);

        var btn = ZDK.Page.getButton("Proceed to Widget");
        var save_button = ZDK.UI.getElementByID("WB_Save_1");
        var re1 = /^\d{1}$|^\d{2}$/
        var overall_exp_regex = /^\d{1,2}(\.\d{1,2})?$/
        var year_and_month_regex = /^\d{1,2}$/

        Yearsatbusiaddr.setMaxLength(2);
        monthatbussaddr.setMaxLength(2);
        OverallProExp.setMaxLength(2);
    }
    catch (e) {
        console.log(e);
    }
}
if (field_name == "Years_at_Business_Address") {
    console.log("inside Years_at_Business_Address");

    var years_business = ZDK.Page.getField("Years_at_Business_Address").getValue();
    if (years_business != null) {
        if (getyeasvalue > 99) {
            Yearsatbusiaddr.showError("Please enter a valid years");
            if (!empty_data.includes(btn)) {
                btn.disable();
            }
            if (!empty_data.includes(save_button)) {
                save_button.setVisibility(false);
            }
            return false;
        }
        if (!re1.test(years_business)) {
            Yearsatbusiaddr.showError("Alphabets and Special Character Not Allowed");
            if (!empty_data.includes(btn)) {
                btn.disable();
            }
            if (!empty_data.includes(save_button)) {
                save_button.setVisibility(false);
            }
            return false;
        }
        else {
            if (!empty_data.includes(btn)) {
                btn.enable();
            }
            if (!empty_data.includes(save_button)) {
                save_button.setVisibility(true);
            }
            return false;
        }
    } else {
        Yearsatbusiaddr.showError("Please enter valid Years at Business Address");
        if (!empty_data.includes(btn)) {
            btn.disable();
        }
        if (!empty_data.includes(save_button)) {

            save_button.setVisibility(false);
        }
        return false;
    }

}
if (field_name == "Months_in_current_job1") {
    console.log("inside Months_in_current_job1");
    if (ZDK.Page.getField("Months_in_current_job1").getValue() != null && ZDK.Page.getField("Months_in_current_job1").getValue() != "") {

        if (ZDK.Page.getField("Months_in_current_job1").getValue() > 12) {
            ZDK.Page.getField("Months_in_current_job1").showError("Please Enter Valid Month");
            if (!empty_data.includes(btn)) {
                btn.disable();
            }
        }
        else {
            var btn = ZDK.Page.getButton("Proceed to Widget");
            // if (!empty_data.includes(btn)) {
            btn.enable();
            // }
        }

    }
}
if (field_name == "Months_at_Business_Address") {
    console.log("inside Months_at_Business_Address");
    if (getmonthvalue != null) {
        if (!re1.test(getmonthvalue) && getmonthvalue != null) {
            monthatbussaddr.showError("Alphabets and Special Character Not Allowed");
            if (!empty_data.includes(btn)) {
                btn.disable();
            }
            if (!empty_data.includes(save_button)) {
                save_button.setVisibility(false);
            }
        } else if (getmonthvalue > 11) {
            monthatbussaddr.showError("Please enter valid Months at Business Address");
            if (!empty_data.includes(btn)) {
                btn.disable();
            }
            if (!empty_data.includes(save_button)) {
                save_button.setVisibility(false);
            }
        }
        else {
            if (!empty_data.includes(btn)) {
                if (!empty_data.includes(btn)) {
                    btn.enable();
                }
                if (!empty_data.includes(save_button)) {
                    save_button.setVisibility(true);
                }
            }
        }
    } else {
        monthatbussaddr.showError("Please enter valid Months at Business Address");
        if (!empty_data.includes(btn)) {
            btn.disable();
        }
        if (!empty_data.includes(save_button)) {
            save_button.setVisibility(false);
        }
    }

}

if (field_name == "No_of_months" || field_name == "No_of_years") {
    try {
        var month = ZDK.Page.getField('No_of_months');
        var year = ZDK.Page.getField('No_of_years');
        var month_value = month.getValue();
        var year_value = year.getValue();
        console.log(month_value + year_value + "year_value_CommonApiCall");

        if (year_value && month_value) {

            if (year_value > 99) {
                year.showError("Please enter the correct Year");
                ZDK.Page.getField("Overall_Professional_Experience_In_years").setValue("");
                save_button.setVisibility(false);
            }
            else if (month_value > 12) {
                month.showError("Please enter the correct Month");
                ZDK.Page.getField("Overall_Professional_Experience_In_years").setValue("");
                save_button.setVisibility(false);
            }
            else if (!year_and_month_regex.test(year_value) && year_value != "") {
                year.showError("Alphabets and Special Character Not Allowed");
                ZDK.Page.getField("Overall_Professional_Experience_In_years").setValue("");
                save_button.setVisibility(false);

            }
            else if (!year_and_month_regex.test(month_value) && month_value != "") {
                month.showError("Alphabets and Special Character Not Allowed");
                ZDK.Page.getField("Overall_Professional_Experience_In_years").setValue("");
                save_button.setVisibility(false);

            }
            else {
                var result = parseFloat(year_value) + (parseFloat(month_value) / 12);
                var rounded_value = result.toFixed(2);
                // ZOHO.CRM.API.setFieldValue('Combined_Field_Name', result);
                console.log(rounded_value + "year_value2");
                ZDK.Page.getField('Overall_Professional_Experience_In_years').setValue(rounded_value);
                save_button.setVisibility(true);

                // btn.enable();
            }

        }

    }
    catch (e) {
        console.log(e);
    }
}


if (field_name == "Official_Email_ID") {
    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
    try {
        console.log("inside Official_Email_ID");
        var official_Email_ID = ZDK.Page.getField("Official_Email_ID").getValue();
        ZDK.Page.getField("Verify_OTP").setValue(null);
        ZDK.Page.getField("Match").setValue(null);
        ZDK.Page.getField("Email_verification_status").setValue(null);
        ZDK.Page.getField("Resend_OTP").setValue(false);
        var app_detai = ZDK.Page.getField('Loan_Application').getValue();
        var type_of_Applicant = ZDK.Page.getField("Type_of_Applicant").getValue();
        var app_id = app_detai.id;

        var respon1 = ZDK.Apps.CRM.Accounts.fetchById(app_id);
        var app_email = respon1._Entity_Email;
        console.log(app_email);

        var respon = ZDK.Apps.CRM.Accounts.fetchRelatedRecords(app_id, 'Contacts');
        var emprespon = ZDK.Apps.CRM.Accounts.fetchRelatedRecords(app_id, 'Employment_Details');
        console.log(respon);
        console.log(emprespon);

        for (var i = 0; i < respon.length; i++) {

            var respon11 = respon[i];
            // console.log(respon11);

            var co_applicant_email = respon11._Personal_Email_ID;
            var co_applicant_name = respon11._Full_Name;

            console.log("applicant-email: " + app_email + " " + "Co-applicant email: " + co_applicant_email + "co-applicant name:" + co_applicant_name + "type of applicant:" + type_of_Applicant);

            if (app_email.toLowerCase() == official_Email_ID.toLowerCase() && (type_of_Applicant == "Co-applicant" || type_of_Applicant == "Guarantor")) {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert("Already Existing this EmailID!");
                ZDK.Page.getField("Official_Email_ID").setValue(null);
                break


            }
            else if (co_applicant_email != null) {
                var co_appName = ZDK.Page.getField("Applicant_details").getValue();
                var co_appName1 = co_appName.name;
                if (co_applicant_email.toLowerCase() == official_Email_ID.toLowerCase() && co_applicant_name != co_appName1) {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("Already Existing this EmailID!");
                    ZDK.Page.getField("Official_Email_ID").setValue(null);
                    break


                }
            }


        }

        for (var j = 0; j < emprespon.length; j++) {
            var empOffEml = emprespon[j];
            var empEmail = empOffEml._Official_Email_ID;
            if (empEmail != null) {

                if (empEmail.toLowerCase() == official_Email_ID.toLowerCase() && (type_of_Applicant == "Co-applicant" || type_of_Applicant == "Guarantor")) {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("Already Existing this EmailID!");
                    ZDK.Page.getField("Official_Email_ID").setValue(null);
                    break


                }
            }
        }



        var eid = ZDK.Page.getField('Official_Email_ID');
        var eid_val = eid.getValue();
        var loanid = ZDK.Page.getField("Loan_Application");
        var applicant = ZDK.Page.getField("Applicant_details");
        if (eid_val) {
            try {
                var userid = ($Crm.user).id;
                console.log(userid)

                var logger = {};
                logger.API_triggered_user = { "id": userid }

                logger.API = "Email Authentication Advanced";
                logger.Name = "Email Authentication Advanced"
                logger.Loan_Application = { "id": loanid.getValue().id }
                console.log(loanid.getValue().id)
                logger.Loan_Application_ID = loanid.getValue().id
                console.log(applicant.getValue().id)
                logger.Applicant_ID = applicant.getValue().id
                logger.Applicant = { "id": applicant.getValue().id }

                var lan = ZDK.Page.getField("Name").getValue()
                console.log(lan)
                logger.Application_Number = lan;
                logger.Request_Time = new Date().toLocaleString();
                var employer_name = ZDK.Page.getField("Employer_name").getValue();
                console.log(employer_name)
                var app = ZDK.Page.getField("Applicant_details").getValue();
                console.log(app)
                var details = { "email": eid_val, "version": "3", "organization_name": employer_name.name, "individual_name": app.name };
                details = JSON.stringify(details)
                logger = JSON.stringify(logger)
                //Nikil - Domain Master Check - Starts

                try {
                    // var query = `select Name, Domain, Updated_at, Modified_Time, Domain_age, IP_Blacklist, Spam_email, Is_Expired, Effective_date, Expiry_date from Domain_Check_Master where ((Name = '${employer_name?.name}' and Domain = '${eid_val?.split("@")?.[1]}') and Active_Status = Active)`
                    // var parameters = { "select_query": query };
                    // var get_domain_check_master_responce = ZDK.Apps.CRM.Connections.invoke("zohocrmall", "https://www.zohoapis.in/crm/v8/coql", "POST", 2, parameters, {});
                    // console.log("Responce,", get_domain_check_master_responce);
                    const res = ZDK.Apps.CRM.Functions.execute("csel_domain_master_check_fn", { emp_name: employer_name.name, inp_domain: eid_val?.split("@")[1] })

                    console.log("RES", res.details.output)
                    // debugger;
                    const enc_res = JSON.parse(res?.details?.output)

                    if (enc_res.company_listed === false && enc_res.retrigger_needed === true) {

                        console.log("Retrigger or Not Listed")

                        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/EMAILVERIFICATIONADVANCED/actions/execute" }
                        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
                        console.log("voter id api: ", response)

                        response = JSON.parse(response._details.output)

                        let responseobj = response.data.result

                        const store_data = {
                            "Domain": eid_val?.split("@")[1],
                            "Domain_age": Math.round(responseobj.additional_info.whois_info.age_year),
                            "Effective_date": responseobj.additional_info.whois_info.creation_date,
                            "Name": employer_name.name,
                            "Employer_name": employer_name.name,
                            "Expiry_date": responseobj.additional_info.whois_info.expiration_date,
                            "Spam_email": responseobj.additional_info.spam_record.spam_email?.toString(),
                            "IP_Blacklist": responseobj.additional_info.spam_record.ip_blacklist?.toString(),
                            "Is_Expired": responseobj.additional_info.whois_info.expired?.toString(),
                            "Application_Number": lan
                        }

                        console.log("store data", store_data)

                        // if (responseobj?.additional_info?.company_info?.org_domain_match[0]?.match) {
                        if (responseobj?.result_summary?.org_domain_match === true) {

                            const res_1 = ZDK.Apps.CRM.Functions.execute("csel_domain_master_modify", { domainData: encodeURIComponent(JSON.stringify(store_data)) })

                            console.log("Res_1", res_1);

                        }


                    } else {

                        console.log("Else of Retrigger or Not Listed")

                        console.log("check_status equal to true")

                        var response = {
                            data: {
                                execution_status: "executed",
                                result: {
                                    additional_info: enc_res?.additional_info,
                                    result_summary: {
                                        org_domain_match: true
                                    },
                                    validation_data: {
                                        result: "Valid"
                                    }
                                }
                            }
                        }

                        response.data.result.additional_info.spam_record.ip_blacklist = response.data.result.additional_info.spam_record.ip_blacklist === 'true';

                        response.data.result.additional_info.spam_record.spam_email = response.data.result.additional_info.spam_record.spam_email === 'true';

                        response.data.result.additional_info.whois_info.expired = response.data.result.additional_info.whois_info.expired === 'true';

                        console.log("Retrigger", response)

                    }


                } catch (err) {
                    console.error("Domain_Master_Check", err)
                    var param_map = {
                        "Log_Message": "Employment email error:" + e,
                        "API_Logger_Name": "Employment email error:",
                        "Loan_Application": loanid.getValue().id,
                        "API": "Employment email error:",
                        "Applicant": applicant.getValue().id,
                        "Triggered_From": "Employment Details - onChange - api call"
                    };
                    var param_map_str = JSON.stringify(param_map);

                    var rest_param = { "param_map": encodeURI(param_map_str) }
                    var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
                }

                console.log(response)
                console.log("EMAILVERIFICATIONADVANCED", response)
                var param_map = {
                    "Log_Message": response,
                    "API_Logger_Name": "Domain verification data ",
                    "Loan_Application": loanid.getValue().id,
                    "API": "Domain verification data",
                    "Applicant": applicant.getValue().id,
                    "Triggered_From": "Employment Details - onChange - api call - data",
                };
                var param_map_str = JSON.stringify(param_map);

                var rest_param = { "param_map": encodeURI(param_map_str) }
                var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);

                if (!response.data.result.hasOwnProperty("error_code")) {
                    if (response.data.execution_status === "executed") {
                        var responseobj = response.data.result
                        if (responseobj.validation_data.result != null && responseobj.validation_data.result != "") {
                            ZDK.Page.getField("Final_validity_of_the_Email_Id").setValue(responseobj.validation_data.result.toString());
                        }

                        if (responseobj.additional_info.whois_info.age_year != null && responseobj.additional_info.whois_info.age_year != "") {
                            ZDK.Page.getField("Domain_Age_in_Year").setValue(responseobj.additional_info.whois_info.age_year.toString());

                        }

                        ZDK.Page.getField("Is_Expired").setValue(responseobj.additional_info.whois_info.expired)

                        ZDK.Page.getField("Whether_IP_Address_Blacklisted").setValue(responseobj.additional_info.spam_record.ip_blacklist)
                        // if (responseobj.additional_info.spam_record.spam_email) {
                        //     ZDK.Page.getField("Spam_Report_Count").setValue("Yes");
                        // } else {
                        //     ZDK.Page.getField("Spam_Report_Count").setValue("No");
                        // }
                        ZDK.Page.getField("Spam_Report_Count").setValue(responseobj.additional_info.spam_record.report_count);
                        if (responseobj.additional_info.whois_info.creation_date != null && responseobj.additional_info.whois_info.creation_date != "") {
                            var creation_date = (responseobj.additional_info.whois_info.creation_date).split(" ");
                            creation_date = creation_date[0];
                            if (creation_date != null || creation_date != "") {
                                creation_date = creation_date.split("-");
                                creation_date = creation_date[2] + "/" + creation_date[1] + "/" + creation_date[0];
                                console.log(creation_date);
                                ZDK.Page.getField("Date_16").setValue(creation_date);
                            }
                        }
                        if (responseobj.additional_info.whois_info.expiration_date != null && responseobj.additional_info.whois_info.expiration_date != "") {
                            var creation_date = (responseobj.additional_info.whois_info.expiration_date).split(" ");
                            creation_date = creation_date[0];
                            if (creation_date != null || creation_date != "") {
                                creation_date = creation_date.split("-");
                                creation_date = creation_date[2] + "/" + creation_date[1] + "/" + creation_date[0];
                                console.log(creation_date);
                                ZDK.Page.getField("Date_17").setValue(creation_date);
                            }
                        }
                        if (responseobj.additional_info.whois_info.update_date != null && responseobj.additional_info.whois_info.update_date != "") {
                            var creation_date = (responseobj.additional_info.whois_info.update_date).split(" ");
                            creation_date = creation_date[0];
                            if (creation_date != null || creation_date != "") {
                                creation_date = creation_date.split("-");
                                creation_date = creation_date[2] + "/" + creation_date[1] + "/" + creation_date[0];
                                console.log(creation_date);
                                ZDK.Page.getField("Date_18").setValue(creation_date);
                            }
                        }
                        if (responseobj?.result_summary?.org_domain_match === true) {
                            console.log("inside match if");
                            ZDK.Page.getField('Match').setValue("Yes");
                            ZDK.Page.getField('Match').setReadOnly(true);

                        } else {
                            console.log("inside match else");
                            ZDK.Page.getField('Match').setValue("No");
                            ZDK.Page.getField('Match').setReadOnly(true);
                        }
                        //debugger;
                    }
                }
                ZDK.Client.hideLoader();
            } catch (e) {
                console.log(e)
                //M Izzath Suhail Employment - OPA/FI call -Start
                ZDK.Page.getField('Match').setValue("No");
                //M Izzath Suhail Employment - OPA/FI call -End
                ZDK.Client.hideLoader();
                var param_map = {
                    "Log_Message": "Employment email error:" + e,
                    "API_Logger_Name": "Employment email error:",
                    "Loan_Application": loanid.getValue().id,
                    "API": "Employment email error:",
                    "Applicant": applicant.getValue().id,
                    "Triggered_From": "Employment Details - onChange - data population "
                };
                var param_map_str = JSON.stringify(param_map);

                var rest_param = { "param_map": encodeURI(param_map_str) }
                var response_error = ZDK.Apps.CRM.Functions.execute("error_logger", rest_param);
            }

        }
        ZDK.Client.hideLoader();

    } catch (error) {
        console.log("error", error);

    }

}
if (field_name == "Employer_s_Name") {
    console.log("inside Employer_s_Name");
    if (ZDK.Page.getField("Employer_s_Name").getValue() != "") {
        var a = (ZDK.Page.getField("Employer_s_Name").getValue());
        let regex = /^[a-zA-Z ]+$/;
        if (!a.match(regex)) {
            ZDK.Page.getField("Employer_s_Name").showError("Please enter letters Only");
        }

    }
}
if (field_name == "Type_of_Profession") {
    console.log("inside Type_of_Profession");
    ZDK.Page.getField("Type_of_Course").setValue("-None-");
    ZDK.Page.getField("Registration_Number").setValue("");
    ZDK.Page.getField("Year_of_Registration1").setValue(null);
    ZDK.Page.getField("Name_of_Council").setValue("-None-");
    ZDK.Page.getField("Professional_Verification_Yes_No").setValue("No");
    ZDK.Page.getField("Name1").setValue("");
    ZDK.Page.getField("PL_SEP_Qualification").setValue("");
    ZDK.Page.getField("Type_of_Course").setValue("-None-");
    ZDK.Page.getField("ICSI_membership_number").setValue("");
    ZDK.Page.getField("Certificate_of_practice_Number").setValue("");
    ZDK.Page.getField("COP").setValue("");
    ZDK.Page.getField("CMA_First_name").setValue("");
    ZDK.Page.getField("CMA_Last_Name").setValue("No");
    ZDK.Page.getField("CMA_Middle_name").setValue("");
    ZDK.Page.getField("ICWAI_membership_number").setValue("");
    ZDK.Page.getField("CA_membership_number").setValue("");
}

if (field_name === "Type_of_Course") {
    console.log("inside Type_of_Course");
    ZDK.Page.getField("Registration_Number").setValue("");
    ZDK.Page.getField("Year_of_Registration1").setValue(null);
    ZDK.Page.getField("Name_of_Council").setValue("-None-");
    ZDK.Page.getField("Professional_Verification_Yes_No").setValue("No");
    ZDK.Page.getField("Name1").setValue("");
    ZDK.Page.getField("PL_SEP_Qualification").setValue("");
}
if (field_name == "Pincode_lookup") {
    console.log("inside Pincode_lookup");
    if (ZDK.Page.getField("Business_City").getValue() != null && ZDK.Page.getField("Business_City").getValue() != "") {
        ZDK.Page.getField("District").setValue(ZDK.Page.getField("Business_City").getValue());
        ZDK.Page.getField("District").setReadOnly(true);
    }
    else {
        ZDK.Page.getField("District").setReadOnly(false);
    }
}
if (field_name == "Registration_Number") {

    if (ZDK.Page.getField("Type_of_Profession").getValue() == "Doctor") {
        if (ZDK.Page.getField("Registration_Number").getValue() == "") {

            ZDK.Page.getField("Professional_Verification_Yes_No").setValue("");
        }
    }
}
if (field_name == "Office_Pin") {

    if (ZDK.Page.getField("Office_State").getValue() != "") {
        ZDK.Page.getField("Office_State").setReadOnly(true);
    }
    if (ZDK.Page.getField("Office_City").getValue() != null && ZDK.Page.getField("Office_City").getValue() != "") {
        ZDK.Page.getField("Office_City").setReadOnly(true);
    }
}
if (field_name == "Pincode_lookup") {
    if (ZDK.Page.getField("State_lookup").getValue() != "") {
        ZDK.Page.getField("State_lookup").setReadOnly(true);
    }
}
if (field_name == "Office_Address_1" || field_name == "Office_Address_2" || field_name == "Office_State" || field_name == "Office_Pin" || field_name == "Office_City") {
    ZDK.Page.getField("Sherlock_trigger").setValue(true);
}

if (field_name === "Nature_of_business") {

    console.log("inside Nature_of_business");
    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });

    var loan_application_id = ZDK.Page.getField("Loan_Application").getValue().id;
    var la_record = ZDK.Apps.CRM.Accounts.fetchById(loan_application_id);
    var loanType = la_record.Loan_Product_Type;

    var value_ = ZDK.Page.getField("Nature_of_business").getValue();
    var nature = ZDK.Page.getField("Industry")
    //nature.setCriteria("(Nature_of_Business:equals:" + value_ + ")", { filterOnSearch: true });

    nature.setCriteria("((Nature_of_Business:equals:" + value_ + ") and (Loan_Type:equals:" + loanType + "))", { filterOnSearch: true });

    ZDK.Client.hideLoader()

    try {
        ZDK.Page.getField("Industry").setValue(null);
    }
    catch (e) {
        console.log(e);
    }

}
if (field_name === "Date_of_incorporation_Inception") {
    console.log("inside Date_of_incorporation_Inception");
    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
    var businessvintage = ZDK.Page.getField('Business_Vintage');
    businessvintage.setValue("")

    var dateofinc = ZDK.Page.getField('Date_of_incorporation_Inception');
    var dateString = (dateofinc.getValue()).split("/").reverse().join("-");
    console.log(dateString)
    var dob = new Date(dateString);
    console.log(dob)
    var month_diff = Date.now() - dob.getTime();
    console.log(month_diff)
    var age_dt = new Date(month_diff);
    console.log(age_dt)
    var year = age_dt.getUTCFullYear();
    var month = age_dt.getUTCMonth();
    console.log(year)
    var age = Math.abs(year - 1970);
    console.log(String(age));
    //CTLZ-32495 --> start
    var viewYear = "";
    var viewMonth = "";
    var yearMonthView = "";

    if (String(age) === "1" || String(age) === "0") {
        viewYear = String(age) + " Year ";
    } else {
        viewYear = String(age) + " Years ";
    }

    if (String(month) === "1" || String(month) === "0") {
        viewMonth += String(month) + " Month";
    } else {
        viewMonth += String(month) + " Months";
    }

    yearMonthView = viewYear.concat(viewMonth);
    //CTLZ-32495 --> end

    var businessvintage = ZDK.Page.getField('Business_Vintage');
    var businessvintageview = ZDK.Page.getField('Business_Vintage1');//CTLZ-32495

    getdate1 = dateofinc.getValue();

    function isFutureDate(idate) {
        var today = new Date().getTime(),
            idate = idate.split("/");
        idate = new Date(idate[2], idate[1] - 1, idate[0]).getTime();
        return (today - idate) < 0;
    }
    // Demo example
    let validate = (isFutureDate(getdate1)); // true
    // console.log(isFutureDate("01/01/2014")); // false
    //End
    console.log(validate);

    businessvintage.setReadOnly(true)

    if (validate) {
        var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        if (ZDK.Page.getButton('Proceed to Widget') != null) {
            buttonObj.disable();
        }
        dateofinc.showError("Future Date Not Allowed");
        ZDK.Client.hideLoader();
        return false;

    }
    else {
        businessvintage.setValue(age);

        var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        if (ZDK.Page.getButton('Proceed to Widget') != null) {
            buttonObj.enable();
        }

        // var threshold = ZDK.Apps.CRM.Connections.invoke("zohocrmall", "https://www.zohoapis.in/crm/v4/Configuration_Module/419602000023559363", "GET", 2, {}, {});

        var threshold;

        try {
            var param_map = { "id": "419602000023559363" };


            var param_map_str = JSON.stringify(param_map);

            rest_param = { "triggered_from": "Employmen_Details.Edit.onChange.BL_Mobile_Number_Validation.GET.threshold", "param_map": encodeURI(param_map_str) }
            headers = {};

            var response = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Employment_Details", rest_param);
            console.log(response)

            var current_data = response._details.output;

            var convert_data = JSON.parse(current_data);

            if (convert_data.error_message == "Empty Response") {

                console.log(convert_data.error_message);

            }
            else if (response._code == "INVALID_DATA") {
                console.log("system failed")
            }

            else if (convert_data.status == "failed") {
                console.log("Function failed")
            }
            else if (convert_data.status == "success") {
                threshold = convert_data.threshold;
                console.log("threshold", threshold)

            }
        } catch (e) {
            console.log(e)
        }
        threshold = threshold;
        if (age < Number(threshold)) {
            if (ZDK.Page.getButton("Proceed to Widget")) {

                ZDK.Page.getButton("Proceed to Widget").disable();
            }
            var data = { 'Entity_Type': ZDK.Page.getField("Entity_Type").getValue(), 'Name_of_Business': ZDK.Page.getField("Name_of_Business").getValue(), 'Nature_of_business': ZDK.Page.getField("Nature_of_business").getValue(), 'Industry': ZDK.Page.getField("Industry").getValue(), 'Date_of_incorporation_Inception': ZDK.Page.getField("Date_of_incorporation_Inception").getValue(), 'Business_Vintage': ZDK.Page.getField("Business_Vintage").getValue(), 'Date_of_incorporation_Inception': ZDK.Page.getField("Date_of_incorporation_Inception").getValue(), 'Is_Business_GST_Registered': ZDK.Page.getField("Is_Business_GST_Registered").getValue(), 'Applicant_details': ZDK.Page.getField("Applicant_details").getValue(), 'Name': ZDK.Page.getField("Name").getValue(), 'Loan_Application': ZDK.Page.getField("Loan_Application").getValue(), 'Type_of_Applicant': ZDK.Page.getField("Type_of_Applicant").getValue(), 'Applicant_Employement_Type': ZDK.Page.getField("Applicant_Employement_Type").getValue(), 'Guarantor': ZDK.Page.getField("Guarantor").getValue(), 'Guarantor_Employment_Type_113': ZDK.Page.getField("Guarantor_Employment_Type_113").getValue(), 'Guarantor_Type': ZDK.Page.getField("Guarantor_Type").getValue(), 'Co_Applicant_Financial_Non_Financial': ZDK.Page.getField("Co_Applicant_Financial_Non_Financial").getValue(), 'Professional_Category': ZDK.Page.getField("Professional_Category").getValue(), 'Employment_ID': ZDK.Page.getField("Employment_ID").getValue(), 'Product_Program': ZDK.Page.getField("Product_Program").getValue(), 'Button': ZDK.Page.getField("Button").getValue(), 'User_id': $Crm.user.id, "record_id": $Page.record_id };
            log(data);
            var fun_cr_res = ZDK.Apps.CRM.Functions.execute("reject_record_create", { 'LADATA': encodeURIComponent(JSON.stringify(data)), "rejection_type": "business vintage", "module": "employment" });
            console.log("API Resp:", fun_cr_res);
            console.log("API Resp:", fun_cr_res._details.output);
            // var reject_reason = ZDK.Apps.CRM.Connections.invoke("zohocrmall", "https://www.zohoapis.in/crm/v4/Rejection_Rules/419602000026323826", "GET", 2, {}, {});

            var Reject_Code;

            try {
                var param_map = { "id": "419602000026323826" };


                var param_map_str = JSON.stringify(param_map);

                rest_param = { "triggered_from": "Employmen_Details.Edit.onChange.BL_Mobile_Number_Validation.GET.reject_code", "param_map": encodeURI(param_map_str) }
                headers = {};

                var response = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Employment_Details", rest_param);
                console.log(response)

                var current_data = response._details.output;

                var convert_data = JSON.parse(current_data);

                if (convert_data.error_message == "Empty Response") {

                    console.log(convert_data.error_message);

                }
                else if (response._code == "INVALID_DATA") {
                    console.log("system failed")
                }

                else if (convert_data.status == "failed") {
                    console.log("Function failed")
                }
                else if (convert_data.status == "success") {
                    Reject_Code = convert_data.Reject_Code;


                }
            } catch (e) {
                console.log(e)
            }

            var reject_code = Reject_Code;
            ZDK.Client.hideLoader();
            ZDK.Client.showAlert('System Reject on Business Stability is less than ' + threshold + ' years. Case cannot be proceeded');
            ZDK.Client.navigateTo('record_list', { module: 'Accounts', custom_view_id: '419602000029418109', custom_data: [{ key: "value" }] }, '_self');
        }
    }
    ZDK.Client.hideLoader();
}
if (field_name == "Entity_Document_Proof") {
    console.log("inside Entity_Document_Proof");
    try {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        ZDK.Page.getField("Document_ID").setValue('');
        ZDK.Page.getField("IT_Returns_Status").setValue('');
        ZDK.Page.getField("Business_Address").setValue('');
        ZDK.Page.getField("Business_Address").setReadOnly(false);
        ZDK.Page.getField("Entity_Name").setValue('');
        ZDK.Page.getField("Name1").setValue('');
        ZDK.Page.getField("Firm_Name").setValue('');
        ZDK.Page.getField("State_Jurisdiction").setValue('');
        ZDK.Page.getField("Current_status_of_registration_under_GST").setValue('');
        ZDK.Page.getField("Registration_Date_of_UDYAM").setValue('');
        ZDK.Page.getField("Name_of_Enterprise_as_per_UDYAM").setValue('');
        ZDK.Page.getField("Pincode_lookup").setValue(null);
        ZDK.Page.getField("Pincode_lookup").setReadOnly(false);
        ZDK.Page.getField("Business_City").setValue(null);
        ZDK.Page.getField("District").setValue(null);
        ZDK.Page.getField("State_lookup").setValue(null);
        ZDK.Page.getField("Country").setValue(null);

        var loan_id = ZDK.Page.getField("Loan_Application").getValue().id
        var data = ZDK.Apps.CRM.Accounts.fetchById(loan_id);
        var product = data._Product_Program;
        var val = ZDK.Page.getField("Entity_Document_Proof").getValue()

        if (val == "Vehicle RC") {
            if (product == "VF Repayment Surrogate") {
            } else {
                ZDK.Client.hideLoader();
                ZDK.Page.getField("Entity_Document_Proof").setValue("-None-")
                ZDK.Client.showAlert("This option is invalid for this flow");
            }
        }
        ZDK.Client.hideLoader();
    } catch (e) {
        console.log(e)
        ZDK.Client.hideLoader();
    }
}
if (field_name == "Area_Code") {

    var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
    var loanid = ZDK.Page.getField('Loan_Application');
    var type = ZDK.Page.getField('Type_of_Applicant');

    var rn = ZDK.Page.getField("Document_ID");
    var rn_val = rn.getValue();
    var area = ZDK.Page.getField("Area_Code");
    var area_val = area.getValue();
    const areacode = new Map([
        ["Delhi", "DL"],
        ["West Bengal", "WB"],
        ["Madhya Pradesh", "MP"],
        ["Jammu And Kashmir", "JK"],
        ["Uttar Pradesh", "UP"],
        ["Himachal Pradesh", "HP"],
        ["Haryana", "HR"],
        ["Jharkhand", "JH"],
        ["Ranchi", "RAN"],
        ["Gurugram", "GUR"],
        ["Kolkata", "CAL"],
        ["Mumbai", "MUM"],
        ["Karnataka", "KA"],
        ["Gujarat (Bhavnagar)", "GJ"],
        ["Telangana", "TS"]

    ]);

    console.log(rn_val, areacode.get(area_val));

    if (rn_val && areacode.get(area_val)) {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var userid = ($Crm.user).id;
        console.log(userid)

        var logger = {};
        logger.API_triggered_user = { "id": userid }
        logger.API = "Shop & Establishments License";
        logger.Name = "Shop & Establishments License API Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        var app_id = ZDK.Page.getField("Applicant_details").getValue().id
        logger.Applicant = { "id": app_id }
        logger.Applicant_ID = app_id.toString()
        logger.Application_Number = ZDK.Page.getField("Name").getValue()
        logger.Request_Time = new Date().toLocaleString();
        var details = { "reg_no": rn_val, "area_code": areacode.get(area_val) };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/SHOPANDESTABLISHMENT/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        if (ZDK.Page.getField("API_populated_address")) {
            ZDK.Page.getField("API_populated_address").setValue(false);
        }
        console.log(response)
        response = JSON.parse(response._details.output)
        console.log(response)
        if (response.data.execution_status != "failed") {
            responseobj = response.data.result
            var ba_pincode = "";
            var address1 = responseobj.address;
            try {


                function extractPinCode(address) {
                    // Regular expression to match a 6-digit PIN code
                    const pinCodeRegex = /\b\d{6}\b/;

                    // Search for the PIN code in the address string
                    const match = address.match(pinCodeRegex);

                    // If a match is found, return it, otherwise return a message indicating no PIN code was found
                    return match ? match[0] : "No PIN code found";
                }
                // Example usage
                // const address = "P-102 Nafees Road Batla House Jamia Nagar Okhla New Delhi New Delhi, Delhi. PIN-110025";
                const ba_pincode = extractPinCode(address1);

                console.log(pinCode); // Output: 110025

                if (ba_pincode.toString().length > 0) {
                    //New code Start --------------------------------
                    try {
                        var param_map = { "pincode": ba_pincode };

                        var param_map_str = JSON.stringify(param_map);

                        rest_param = { "triggered_from": "Applicants.onChange.Applicant_Edit_page.GET.Search.Pincode", "param_map": encodeURI(param_map_str) }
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
                            var final_pincode = convert_data.id;
                        }
                        else if (convert_data.status == "failed") {
                            cosole.log("function failed")
                        }
                    }
                    catch (e) {
                        console.log(e)
                    }
                    console.log("final_pincode", final_pincode);
                    ZDK.Page.getField("Pincode_lookup").setValue({ "id": final_pincode, "name": ba_pincode });
                    ZDK.Page.getField("Pincode_lookup").setReadOnly(true);
                    //New code End --------------------------------
                }


            } catch (e) {

            }
            var consumername = ZDK.Page.getField('Entity_Name');
            if (responseobj.entity_name != '' && responseobj.entity_name != null) {
                consumername.setReadOnly(true);
                consumername.setValue(responseobj.entity_name);
            }

            var address = ZDK.Page.getField('Business_Address');
            if (responseobj.address != '' && responseobj.address != null) {
                address.setReadOnly(true);
                address.setValue(responseobj.address);
                if (ZDK.Page.getField("API_populated_address")) {
                    ZDK.Page.getField("API_populated_address").setValue(true);
                }
            }
        }
        else {
            ZDK.Client.hideLoader();
            var status_msg = response.data.result.error_message;
            if (status_msg != "") {
                ZDK.Client.showAlert("Shop & Establishment API Failed Due To " + status_msg);
            } else {
                ZDK.Client.showAlert("Shop & Establishment API Failed");
            }
        }
        ZDK.Client.hideLoader();
    }
}
if (field_name == "State_Code") {
    var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
    var loanid = ZDK.Page.getField('Loan_Application');
    var type = ZDK.Page.getField('Type_of_Applicant');

    var rn = ZDK.Page.getField("Document_ID");
    var rn_val = rn.getValue();
    var state = ZDK.Page.getField("State_Code");
    var state_val = state.getValue();

    const statecode = new Map([
        ["Delhi", "DL"],
        ["Goa", "GA"],
        ["Himachal Pradesh", "HP"],
        ["Chhattisgarh", "CG"],
        ["Jharkhand", "JH"],
        ["Kerala", "KL"],
        ["Pondicherry", "PY"]
    ]);
    // var statecode=JSON.parse('{"Delhi":"DL","Goa":"GA","Himachal Pradesh":"HP","Chhattisgarh":"CG","Jharkhand":"JH","Kerala":"KL","Pondicherry":"PY"}')
    console.log(statecode.get(state_val))
    if (rn_val && statecode.get(state_val)) {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var userid = ($Crm.user).id;
        // console.log(statecode.state_val)

        var logger = {};
        logger.API_triggered_user = { "id": userid }
        logger.API = "FDA";
        logger.Name = "FDA API Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        var app_id = ZDK.Page.getField("Applicant_details").getValue().id
        logger.Applicant = { "id": app_id }
        logger.Applicant_ID = app_id.toString()
        logger.Request_Time = new Date().toLocaleString();
        var details = { "license_no": rn_val, "state": statecode.get(state_val) };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/FDALICENSE/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        console.log(response);
        if (ZDK.Page.getField("API_populated_address")) {
            ZDK.Page.getField("API_populated_address").setValue(false);
        }
        response = JSON.parse(response._details.output)
        console.log(response)
        if (response.data.execution_status != "failed") {
            var responseobj = response.data.result
            console.log(responseobj)

            var name_val = ZDK.Page.getField('Name1');
            if (responseobj.name != '' && responseobj.name != null) {
                name_val.setReadOnly(true);
                name_val.setValue(responseobj.name);
            }

            var address = ZDK.Page.getField('Business_Address');
            if (responseobj.address != '' && responseobj.address != null) {
                address.setReadOnly(true);
                address.setValue(responseobj.address);
                if (ZDK.Page.getField("API_populated_address")) {
                    ZDK.Page.getField("API_populated_address").setValue(true);
                }
            }
        }
        else {
            var error_msg = response.data.result.error_message;
            if (error_msg != "") {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert("FDA API is failed Due to " + error_msg);
            }
            else {
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert("FDA API is failed");
            }
        }

        ZDK.Client.hideLoader();
    }
}

if (field_name == "Document_ID") {
    var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
    var loanid = ZDK.Page.getField('Loan_Application');
    var type = ZDK.Page.getField('Type_of_Applicant');
    if (entity_proof == "Vehicle RC") {
        var rc = ZDK.Page.getField("Document_ID");
        var rc_val = rc.getValue();
        var loanid = ZDK.Page.getField("Loan_Application");



        if (rc_val) {
            ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
            var userid = ($Crm.user).id;
            console.log(userid)
            var logger = {};
            logger.API_triggered_user = { "id": userid }
            logger.API = "Vehicle RC";
            logger.Name = "Vehicle RC API Response"
            logger.Loan_Application = { "id": loanid.getValue().id }
            logger.Loan_Application_ID = loanid.getValue().id
            var app_id = ZDK.Page.getField("Applicant_details").getValue().id
            logger.Applicant = { "id": app_id }
            logger.Applicant_ID = app_id.toString()
            logger.Application_Number = ZDK.Page.getField("Name").getValue()
            logger.Request_Time = new Date().toLocaleString();
            var details = { "vehicle_registration_number": rc_val };
            details = JSON.stringify(details)
            logger = JSON.stringify(logger)
            var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/VEHICLERC/actions/execute" }
            var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
            console.log(response)
            response = JSON.parse(response._details.output)
            console.log(response)
            if (response.data.execution_status != "failed") {
                responseobj = response.data.result
                var name_val = ZDK.Page.getField('RC_Owner_Name');
                name_val.setReadOnly(true);
                name_val.setValue(responseobj.owner_name);
            } else {
                rc.showError("API Failed");
            }
            ZDK.Client.hideLoader();
        }
    }
    if (entity_proof == "IT Returns") {
        var ack_no = ZDK.Page.getField("Document_ID").getValue();
        var itr_rgx = /^[0-9]{15}$/;

        console.log(itr_rgx.test(ack_no));
        console.log(ack_no);



    }

    if (entity_proof == "Importer-Exporter Code") {

        var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
        var loanid = ZDK.Page.getField('Loan_Application');
        var type = ZDK.Page.getField('Type_of_Applicant');

        var doc = ZDK.Page.getField("Document_ID");
        var rn_val = doc.getValue();
        //console.log(rn_val)
        if (rn_val) {
            ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
            var userid = ($Crm.user).id;
            console.log(userid)

            var logger = {};
            logger.API_triggered_user = { "id": userid }
            logger.API = "IEC";
            logger.Name = "IEC API Response"
            logger.Loan_Application = { "id": loanid.getValue().id }
            logger.Loan_Application_ID = loanid.getValue().id
            var app_id = ZDK.Page.getField("Applicant_details").getValue().id
            logger.Applicant = { "id": app_id }
            logger.Applicant_ID = app_id.toString()
            logger.Application_Number = ZDK.Page.getField("Name").getValue()
            logger.Request_Time = new Date().toLocaleString();
            logger.Type_of_Applicant = type.getValue()
            logger.Request_Time = new Date().toLocaleString();
            var details = { "iec": rn_val };
            details = JSON.stringify(details)
            logger = JSON.stringify(logger)
            var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/IMPORTEREXPORTERCODE/actions/execute" }
            var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
            if (ZDK.Page.getField("API_populated_address")) {
                ZDK.Page.getField("API_populated_address").setValue(false);
            }
            console.log(response)
            response = JSON.parse(response._details.output)
            console.log(response)
            if (response.data.execution_status != "failed") {
                var responseobj = response.data.result

                var address = ZDK.Page.getField('Business_Address');
                address.setReadOnly(false);
                var ba_pn_and_add = responseobj.party_name_and_address;
                var ba_address = responseobj.address;
                var ba_pincode = "";
                if (ba_pn_and_add.toString().length > 0) {
                    var ba_pn_and_add_l = ba_pn_and_add.toString().split(",");
                    if (ba_pn_and_add_l[ba_pn_and_add_l.length - 1].toString().length > 0) {
                        ba_pincode = ba_pn_and_add_l[ba_pn_and_add_l.length - 1];
                    }
                }
                if (ba_pincode.toString().length < 3) {
                    var ba_address_l = ba_address.toString().split(",");
                    if (ba_address_l[ba_address_l.length - 1].toString().length > 0) {
                        ba_pincode = ba_address_l[ba_address_l.length - 1];
                    }
                }
                if (ba_pincode.toString().length > 0) {
                    //New code Start --------------------------------
                    try {
                        var param_map = { "pincode": ba_pincode };

                        var param_map_str = JSON.stringify(param_map);

                        rest_param = { "triggered_from": "Applicants.onChange.Applicant_Edit_page.GET.Search.Pincode", "param_map": encodeURI(param_map_str) }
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
                            var final_pincode = convert_data.id;
                        }
                        else if (convert_data.status == "failed") {
                            cosole.log("function failed")
                        }
                    }
                    catch (e) {
                        console.log(e)
                    }
                    console.log("final_pincode", final_pincode);
                    ZDK.Page.getField("Pincode_lookup").setValue({ "id": final_pincode, "name": ba_pincode });
                    ZDK.Page.getField("Pincode_lookup").setReadOnly(true);
                    //New code End --------------------------------
                }
                address.setValue(responseobj.address);
                address.setReadOnly(true);
                if (ZDK.Page.getField("API_populated_address")) {
                    ZDK.Page.getField("API_populated_address").setValue(true);
                }
            }
            else {
                ZDK.Client.hideLoader();
                // var rc = ZDK.Page.getField("Document_ID");
                // rc.showError("IEC API Failed");
                var status_msg = response.data.result.error_message;
                if (status_msg != "") {
                    ZDK.Client.showAlert("IEC API Failed Due To " + status_msg);
                } else {
                    ZDK.Client.showAlert("IEC API Failed");
                }
            }
            ZDK.Client.hideLoader();


        }
    }

    if (entity_proof == "FSSAI License") {

        var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
        var loanid = ZDK.Page.getField('Loan_Application');
        var type = ZDK.Page.getField('Type_of_Applicant');

        var doc = ZDK.Page.getField("Document_ID");

        var rn_val = doc.getValue();
        var fssai_rgx = /^[0-9]{14}$/;
        console.log(rn_val.match(fssai_rgx))
        if (rn_val.match(fssai_rgx)) {

            var buttonObj = ZDK.Page.getButton('Proceed to Widget');
            if (!empty_data.includes(buttonObj)) {
                buttonObj.enable();
            }

            if (rn_val) {
                ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                var userid = ($Crm.user).id;
                console.log(userid)

                var logger = {};
                logger.API_triggered_user = { "id": userid }

                logger.API = "FSSAI";
                logger.Name = "FSSAI API Response"
                logger.Loan_Application = { "id": loanid.getValue().id }
                logger.Loan_Application_ID = loanid.getValue().id
                logger.Request_Time = new Date().toLocaleString();
                var app_id = ZDK.Page.getField("Applicant_details").getValue().id
                logger.Applicant = { "id": app_id }
                logger.Applicant_ID = app_id.toString()
                logger.Application_Number = ZDK.Page.getField("Name").getValue()
                logger.Type_of_Applicant = type.getValue()
                var details = { "reg_no": rn_val };
                details = JSON.stringify(details)
                logger = JSON.stringify(logger)
                var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/FSSAILICENSE/actions/execute" }
                var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
                if (ZDK.Page.getField("API_populated_address")) {
                    ZDK.Page.getField("API_populated_address").setValue(false);
                }
                console.log(response)
                response = JSON.parse(response._details.output)
                console.log(response)
                if (response.data.execution_status != "failed") {
                    var responseobj = response.data.result
                    console.log(responseobj);
                    response_data_list = responseobj.address.toString().split(",");
                    if (response_data_list.length > 0) {
                        pincode = response_data_list[(response_data_list.length - 1)];
                        if (pincode.toString().length > 0) {
                            //New code Start --------------------------------
                            try {
                                var param_map = { "pincode": pincode };

                                var param_map_str = JSON.stringify(param_map);

                                rest_param = { "triggered_from": "Applicants.onChange.Applicant_Edit_page.GET.Search.Pincode", "param_map": encodeURI(param_map_str) }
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
                                    var final_pincode = convert_data.id;
                                }
                                else if (convert_data.status == "failed") {
                                    cosole.log("function failed")
                                }
                            }
                            catch (e) {
                                console.log(e)
                            }
                            console.log("final_pincode", final_pincode);
                            ZDK.Page.getField("Pincode_lookup").setValue({ "id": final_pincode, "name": pincode });
                            ZDK.Page.getField("Pincode_lookup").setReadOnly(true);
                            //New code End --------------------------------
                        }
                    }
                    var consumername = ZDK.Page.getField('Firm_Name');
                    consumername.setReadOnly(true);
                    consumername.setValue(responseobj.firm_name);

                    var address = ZDK.Page.getField('Business_Address');
                    if (ZDK.Page.getField("API_populated_address")) {
                        ZDK.Page.getField("API_populated_address").setValue(true);
                    }
                    address.setReadOnly(true);
                    address.setValue(responseobj.address);
                } else {
                    // doc.showError("FSSAI API Failed");
                    ZDK.Client.hideLoader();
                    var status_msg = response.data.result.error_message;
                    if (status_msg != "") {
                        ZDK.Client.showAlert("FSSAI API Failed Due To " + status_msg);
                    } else {
                        ZDK.Client.showAlert("FSSAI API Failed");
                    }
                }
                ZDK.Client.hideLoader();
            }
        }
        else {
            rn.showError("Enter a valid Register Number");
            var consumername = ZDK.Page.getField('Firm_Name');
            consumername.setReadOnly(false);
            consumername.setValue('');

            var address = ZDK.Page.getField('Business_Address');
            address.setReadOnly(false);
            address.setValue('');

            var buttonObj = ZDK.Page.getButton('Proceed to Widget');
            if (!empty_data.includes(buttonObj)) {

                buttonObj.disable();
            }
        }

    }

    if (entity_proof == "Udhyog Aadhar") {
        var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
        var loanid = ZDK.Page.getField('Loan_Application');
        var type = ZDK.Page.getField('Type_of_Applicant');

        var doc = ZDK.Page.getField("Document_ID");

        var uan_val = doc.getValue();
        if (uan_val) {
            ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
            var userid = ($Crm.user).id;
            console.log(userid)
            var logger = {};
            logger.API_triggered_user = { "id": userid }
            logger.API = "Udhyog Aadhar";
            logger.Name = "Udhyog Aadhar API Response"
            logger.Loan_Application = { "id": loanid.getValue().id }
            logger.Loan_Application_ID = loanid.getValue().id
            var app_id = ZDK.Page.getField("Applicant_details").getValue().id
            logger.Applicant = { "id": app_id }
            logger.Applicant_ID = app_id.toString()
            logger.Application_Number = ZDK.Page.getField("Name").getValue()
            logger.Type_of_Applicant = type.getValue()
            logger.Request_Time = new Date().toLocaleString();
            var details = { "uan": uan_val };
            details = JSON.stringify(details)
            logger = JSON.stringify(logger)
            var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/UDYOGAADHAR/actions/execute" }
            var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
            console.log(response);
            if (ZDK.Page.getField("API_populated_address")) {
                ZDK.Page.getField("API_populated_address").setValue(false);
            }
            response = JSON.parse(response._details.output)
            console.log(response)
            if (response.data.execution_status != "failed") {
                var responseobj = response.data.result
                var consumername = ZDK.Page.getField('Business_Address');
                consumername.setValue(responseobj.address);
                if (responseobj.address != null) {
                    consumername.setReadOnly(true);
                    if (ZDK.Page.getField("API_populated_address")) {
                        ZDK.Page.getField("API_populated_address").setValue(true);
                    }
                }
            }
            else {
                ZDK.Client.hideLoader();
                var status_msg = response.data.result.error_message;
                if (status_msg != "") {
                    ZDK.Client.showAlert("Udhyog Aadhar Failed Due To " + status_msg);
                } else {
                    ZDK.Client.showAlert("Udhyog Aadhar Failed");
                }
            }
            ZDK.Client.hideLoader();
        }

    }

    if (entity_proof == "Udyam") {
        var udyam = ZDK.Page.getField('Document_ID');
        var udyam_val = udyam.getValue();
        var loanid = ZDK.Page.getField('Loan_Application');
        //console.log(loanid.getValue())

        var udyam_rgx = /^[uU][dD][yY][aA][mM][-][a-zA-Z]{2}[-]\d{2}[-]\d{7}$/;

        var enterprise = ZDK.Page.getField('Name_of_Enterprise_as_per_UDYAM');
        enterprise.setValue('');
        enterprise.setReadOnly(false);

        var r_date = ZDK.Page.getField('Registration_Date_of_UDYAM');
        r_date.setValue('');
        r_date.setReadOnly(false);

        if (udyam_val.match(udyam_rgx)) {

            var buttonObj = ZDK.Page.getButton('Proceed to Widget');
            if (!empty_data.includes(buttonObj)) {
                buttonObj.enable();
            }
            console.log("test")
            if (udyam_val) {
                ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                var userid = ($Crm.user).id;
                console.log(userid)

                var logger = {};
                logger.API_triggered_user = { "id": userid }
                logger.API = "UDYAM";
                logger.Name = "UDYAM API Response"
                logger.Loan_Application = { "id": loanid.getValue().id }
                logger.Loan_Application_ID = loanid.getValue().id
                var app_id = ZDK.Page.getField("Applicant_details").getValue().id
                logger.Applicant = { "id": app_id }
                logger.Applicant_ID = app_id.toString()
                logger.Application_Number = ZDK.Page.getField("Name").getValue()
                logger.Type_of_Applicant = type.getValue()
                logger.Request_Time = new Date().toLocaleString();
                var details = { "udyam_registration_no": udyam_val, "pdf_required": true };
                details = JSON.stringify(details)
                logger = JSON.stringify(logger)
                var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/UDYAM/actions/execute" }
                var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
                console.log(response)
                response = JSON.parse(response._details.output)
                console.log(response)
                if (response.data.execution_status != "failed") {
                    var responseobj = response.data.result
                    console.log("res", responseobj)
                    var enterprise = ZDK.Page.getField('Name_of_Enterprise_as_per_UDYAM');
                    enterprise.setReadOnly(true);
                    enterprise.setValue(responseobj.profile.name);

                    var r_date = ZDK.Page.getField('Registration_Date_of_UDYAM');
                    r_date.setReadOnly(true);
                    r_date.setValue(responseobj.date_of_registration);

                    var pin_code = ZDK.Page.getField('Pincode_lookup');
                    pin_code.setReadOnly(true);
                    pin_code.setValue(responseobj.official_address.pincode);


                    var b_address = ZDK.Page.getField('Business_Address');
                    b_address.setReadOnly(true);
                    var u_address = responseobj.official_address.flat + "," + responseobj.official_address.premises + "," + responseobj.official_address.road + "," + responseobj.official_address.village + "," + responseobj.official_address.city + "," + responseobj.official_address.state + "," + responseobj.official_address.pincode;
                    b_address.setValue(responseobj.official_address.flat + "," + responseobj.official_address.premises + "," + responseobj.official_address.road + "," + responseobj.official_address.village + "," + responseobj.official_address.city + "," + responseobj.official_address.state + "," + responseobj.official_address.pincode);

                    var pincode = responseobj.official_address.pincode;
                    if (pincode != null) {
                        //New code Start --------------------------------
                        try {
                            var param_map = { "pincode": pincode };

                            var param_map_str = JSON.stringify(param_map);

                            rest_param = { "triggered_from": "Applicants.onChange.Applicant_Edit_page.GET.Search.Pincode", "param_map": encodeURI(param_map_str) }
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
                                var final_pincode = convert_data.id;
                            }
                            else if (convert_data.status == "failed") {
                                cosole.log("function failed")
                            }
                        }
                        catch (e) {
                            console.log(e)
                        }
                        console.log("final_pincode", final_pincode);
                        //New code End --------------------------------
                        ZDK.Page.getField("Pincode_lookup").setValue({ "id": final_pincode, "name": pincode });
                        ZDK.Page.getField("Pincode_lookup").setReadOnly(true);
                        ZDK.Page.getField("Country").setReadOnly(true);
                        ZDK.Page.getField("Business_City").setReadOnly(true);
                        ZDK.Page.getField("State_lookup").setReadOnly(true);
                        ZDK.Page.getField("District").setReadOnly(true);
                        var ba_pincode = ZDK.Page.getField("Pincode_lookup").getValue().name;
                        console.log(ba_pincode)
                    }
                    else {
                        ZDK.Page.getField("Pincode_lookup").setReadOnly(false);
                        ZDK.Page.getField("Country").setReadOnly(false);
                        ZDK.Page.getField("Business_City").setReadOnly(false);
                        ZDK.Page.getField("State_lookup").setReadOnly(false);
                        ZDK.Page.getField("District").setReadOnly(false);
                        ZDK.Page.getField("State_lookup").setValue(null)
                        ZDK.Page.getField("Pincode_lookup").setValue(null);
                    }
                }
                else {
                    ZDK.Client.hideLoader();
                    var status_msg = response.data.result.error_message;
                    if (status_msg != "") {
                        ZDK.Client.showAlert("UDYAM Registration API Failed Due To " + status_msg);
                    } else {
                        ZDK.Client.showAlert("UDYAM Registration API Failed");
                    }
                }
                ZDK.Client.hideLoader();
            }
            else {

                udyam.showError("Please enter a valid UDYAM Registration Number");
                var buttonObj = ZDK.Page.getButton('Proceed to Widget');
                if (!empty_data.includes(buttonObj)) {
                    buttonObj.disable();
                }
            }
        }
    }

    if (entity_proof == "GST Certificate") {
        var entity_proof = ZDK.Page.getField('Entity_Document_Proof').getValue();
        var loanid = ZDK.Page.getField('Loan_Application');
        var type = ZDK.Page.getField('Type_of_Applicant');

        var doc = ZDK.Page.getField("Document_ID");

        var acno_val = doc.getValue();


        if (acno_val) {

            var userid = ($Crm.user).id;
            ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
            var userid = ($Crm.user).id;
            console.log(userid)

            var logger = {};
            logger.API_triggered_user = { "id": userid }
            logger.API = "GST";
            logger.Name = "GST API Response"
            logger.Loan_Application = { "id": loanid.getValue().id }
            logger.Loan_Application_ID = loanid.getValue().id
            var app_id = ZDK.Page.getField("Applicant_details").getValue().id
            logger.Applicant = { "id": app_id }
            logger.Applicant_ID = app_id.toString()
            logger.Application_Number = ZDK.Page.getField("Name").getValue()
            logger.Type_of_Applicant = type.getValue()
            logger.Request_Time = new Date().toLocaleString();
            var details = { "gstin": acno_val };
            details = JSON.stringify(details)
            logger = JSON.stringify(logger)
            var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/GSPGSTAUTHENTICATION/actions/execute" }
            var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
            console.log(response);
            if (ZDK.Page.getField("API_populated_address")) {
                ZDK.Page.getField("API_populated_address").setValue(false);
            }
            // var ba_pincode = "";
            response = JSON.parse(response._details.output)
            var pincode1 = response.data.execution_path[0].response.response_body;
            // console.log(JSON.parse(pincode1));
            var address1 = JSON.parse(pincode1).result.pradr.adr;
            console.log(address1);

            function extractPinCode(address) {
                // Regular expression to match a 6-digit PIN code
                const pinCodeRegex = /\b\d{6}\b/;

                // Search for the PIN code in the address string
                const match = address.match(pinCodeRegex);

                // If a match is found, return it, otherwise return a message indicating no PIN code was found
                return match ? match[0] : "No PIN code found";
            }
            // Example usage
            // const address = "P-102 Nafees Road Batla House Jamia Nagar Okhla New Delhi New Delhi, Delhi. PIN-110025";
            const ba_pincode = extractPinCode(address1);

            console.log(pinCode); // Output: 110025
            if (response.data.execution_status != "failed") {
                var responseobj = response.data.result
                var name_val = ZDK.Page.getField('Business_Address');
                if (ZDK.Page.getField("API_populated_address")) {
                    ZDK.Page.getField("API_populated_address").setValue(true);
                }
                name_val.setValue(responseobj.business_place_address.complete_address);
                if (responseobj.business_place_address.complete_address != null && responseobj.business_place_address.complete_address != "") {
                    name_val.setReadOnly(true);

                }

                var name_val = ZDK.Page.getField('State_Jurisdiction');
                name_val.setValue(responseobj.state_jurisdiction);
                if (responseobj.state_jurisdiction != null && responseobj.state_jurisdiction != "") {
                    name_val.setReadOnly(true);
                }

                var name_val = ZDK.Page.getField('Current_status_of_registration_under_GST');
                name_val.setValue(responseobj.status);
                if (responseobj.status != null && responseobj.status != "") {
                    name_val.setReadOnly(true);
                }

                if (ba_pincode.toString().length > 0) {
                    //New code Start --------------------------------
                    try {
                        var param_map = { "pincode": ba_pincode };

                        var param_map_str = JSON.stringify(param_map);

                        rest_param = { "triggered_from": "Applicants.onChange.Applicant_Edit_page.GET.Search.Pincode", "param_map": encodeURI(param_map_str) }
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
                            var final_pincode = convert_data.id;
                        }
                        else if (convert_data.status == "failed") {
                            cosole.log("function failed")
                        }
                    }
                    catch (e) {
                        console.log(e)
                    }
                    console.log("final_pincode", final_pincode);
                    ZDK.Page.getField("Pincode_lookup").setValue({ "id": final_pincode, "name": ba_pincode });
                    ZDK.Page.getField("Pincode_lookup").setReadOnly(true);
                    //New code End --------------------------------
                }
            } else {
                // doc.showError("GSTIN API Failed");
                ZDK.Client.hideLoader();
                var status_msg = response.data.result.error_message;
                if (status_msg != "") {
                    ZDK.Client.showAlert("GSTIN API Failed Due To " + status_msg);
                } else {
                    ZDK.Client.showAlert("GSTIN API Failed");
                }
            }
            ZDK.Client.hideLoader();
        }
    }
}
if (field_name === "Electricity_Service_Provider_Name" || field_name === "Electricity_Customer_ID_No") {
    try {
        var loanid = ZDK.Page.getField('Loan_Application');
        var type = ZDK.Page.getField('Type_of_Applicant');
        var userid = ($Crm.user).id;

        console.log(userid)
        var elec_consumer_id = ZDK.Page.getField('Electricity_Customer_ID_No');
        var elec_service = ZDK.Page.getField("Electricity_Service_Provider_Name");
        var elec_consumer_val = elec_consumer_id.getValue();
        var elec_service_val = elec_service.getValue();
        var parameters = {}
        var headers = {};


        var elec_rgx = /^[A-Za-z0-9]{2,20}$/;


        if (elec_consumer_val) {

            if (elec_consumer_val && elec_service_val) {
                if (elec_consumer_val.match(elec_rgx)) {
                    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                    var response = ZDK.Apps.CRM.Functions.execute("electricity_board", { "board_name": btoa(elec_service_val.name) });
                    console.log(response)
                    var code = response._details.output;

                    var loanid = ZDK.Page.getField('Loan_Application');
                    var type = ZDK.Page.getField('Type_of_Applicant');
                    var userid = ($Crm.user).id;

                    var logger = {};
                    logger.API_triggered_user = { "id": userid }
                    logger.API = "ELECTRICITY";
                    logger.Name = "ELECTRICITY API Response"
                    logger.Loan_Application = { "id": loanid.getValue().id }
                    logger.Loan_Application_ID = loanid.getValue().id
                    logger.Request_Time = new Date().toLocaleString();
                    logger.Applicant = { "id": ZDK.Page.getField("Applicant_details").getValue().id };
                    logger.Applicant_ID = ZDK.Page.getField("Applicant_details").getValue().id;
                    var details = { "consumer_id": elec_consumer_val, "service_provider": code };
                    details = JSON.stringify(details)
                    logger = JSON.stringify(logger)
                    var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/ELECTRICITYBILL/actions/execute" }
                    var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
                    console.log(response)
                    response = JSON.parse(response._details.output)
                    console.log(response)
                    if (response.data.execution_status != "failed") {
                        var responseobj = response.data.result
                        var consumername = ZDK.Page.getField('Consumer_Name');
                        if (responseobj.consumer_name != '' && responseobj.consumer_name != null) {
                            consumername.setValue(responseobj.consumer_name);
                            consumername.setReadOnly(true);
                        }
                        ZDK.Page.getField('Email_Address').setValue(responseobj.email_address);
                        ZDK.Page.getField('Address_Electricity').setValue(responseobj.address);
                        ZDK.Page.getField('Mobile_number_Electricity').setValue(responseobj.mobile_number);
                        ZDK.Page.getField('Amount_Payable').setValue((responseobj.amount_payable).replace(/\D/g, ''));
                        ZDK.Page.getField('Bill_Amount').setValue((responseobj.bill_amount).replace(/\D/g, ''));
                        ZDK.Page.getField('Bill_Due_Date').setValue(responseobj.bill_due_date);
                        ZDK.Page.getField('Total_Amount').setValue((responseobj.total_amount).replace(/\D/g, ''));


                    } else {
                        var consumername = ZDK.Page.getField('Consumer_Name');
                        consumername.setValue('');
                        var status_msg = response.data.result.error_message;
                        if (status_msg != "") {
                            ZDK.Client.hideLoader();
                            ZDK.Client.showAlert("The Electricity API has failed. Please verify all the data is correct and ownership proof is available on the Employment page including attachment & notes. If the details are accurate, EITHER re-run the API under ownership section OR manually verify the ownership proof via google check/FCU, if API is still down/failing. Also, ensure that the ownership documents are available on the page.");
                        } else {
                            ZDK.Client.hideLoader();
                            ZDK.Client.showAlert("The Electricity API has failed. Please verify all the data is correct and ownership proof is available on the Employment page including attachment & notes. If the details are accurate, EITHER re-run the API under ownership section OR manually verify the ownership proof via google check/FCU, if API is still down/failing. Also, ensure that the ownership documents are available on the page.");
                        }
                    }
                }
                else {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("Please Enter a Valid Consumer ID");
                    var consumername = ZDK.Page.getField('Consumer_Name');
                    consumername.setValue('');
                }
            }
        }
        ZDK.Client.hideLoader();
    } catch (e) {
        ZDK.Client.hideLoader();
    }
}

if (field_name == "Property_Bill_City" || field_name == "Property_Bill_State" || field_name == "Property_Number") {
    var userid = ($Crm.user).id;
    console.log(userid)
    var p_no = ZDK.Page.getField('Property_Number').getValue();
    var city = ZDK.Page.getField("Property_Bill_City").getValue();
    var state = ZDK.Page.getField("Property_Bill_State").getValue();
    var loanid = ZDK.Page.getField('Loan_Application');
    var type = ZDK.Page.getField('Type_of_Applicant');


    if (p_no && city && state) {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var logger = {};
        logger.API_triggered_user = { "id": userid }
        logger.API = "PROPERTY TAX";
        logger.Name = "PROPERTY TAX API Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        logger.Application_Number = ZDK.Page.getField("Name").getValue();
        logger.Request_Time = new Date().toLocaleString();
        var details = { "state": state, "city": city, "property_no": p_no };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/PROPERTYTAX/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        console.log(response)
        response = JSON.parse(response._details.output)
        console.log(response)
        if (response.data.execution_status != "failed") {

            var responseobj = response.data.result
            // console.log(responseobj)
            // ZDK.Client.hideLoader();
            // if (response._details.statusMessage.execute.execution_status != "failed") {
            var consumername = ZDK.Page.getField('Property_Address');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.property_details.property_address);
            var consumername = ZDK.Page.getField('Owner_Name');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.owner_details[0].owner_name);
            ZDK.Page.getField('Pan_No_of_Owner').setValue(responseobj.owner_details[0].pan_no);
            ZDK.Page.getField('Mobile_No_of_the_Owner').setValue(responseobj.owner_details[0].mobile_no);
            ZDK.Page.getField('Email_Property_Tax').setValue(responseobj.owner_details[0].email);
            ZDK.Page.getField('Billing_Name_of_property').setValue(responseobj.property_details.billing_name);
            ZDK.Page.getField('Billing_Address_of_property').setValue(responseobj.property_details.billing_address);
            ZDK.Page.getField('Total_Tax').setValue(responseobj.tax_calculations[0].total_tax);
            ZDK.Page.getField('Total_Property_Tax_Due').setValue(responseobj.tax_calculations[0].total_tax_due);
            ZDK.Page.getField('Total_Amount_Paid_Rs').setValue(responseobj.tax_calculations[0].total_amount_paid_rs);


        } else {
            ZDK.Client.hideLoader();
            // ZDK.Client.showAlert("Property Tax API Failed");
            ZDK.Page.getField("Property_Bill_City").setValue("");
            ZDK.Page.getField("Property_Bill_State").setValue("");
            var responseobj = response.data.result
            var status_msg = responseobj.error_message;
            if (status_msg != "") {

                if (responseobj.error_code == "504") {
                    ZDK.Client.showAlert("The Property Tax API has failed. Please verify all the data is correct and ownership proof is available on the Employment page including attachment & notes. If the details are accurate, EITHER re-run the API under ownership section OR manually verify the ownership proof via google check/FCU, if API is still down/failing. Also, ensure that the ownership documents are available on the page.");
                }
                else {
                    ZDK.Client.showAlert("The Property Tax API has failed. Please verify all the data is correct and ownership proof is available on the Employment page including attachment & notes. If the details are accurate, EITHER re-run the API under ownership section OR manually verify the ownership proof via google check/FCU, if API is still down/failing. Also, ensure that the ownership documents are available on the page.");
                }
            }
            else {
                ZDK.Client.showAlert("The Property Tax API has failed. Please verify all the data is correct and ownership proof is available on the Employment page including attachment & notes. If the details are accurate, EITHER re-run the API under ownership section OR manually verify the ownership proof via google check/FCU, if API is still down/failing. Also, ensure that the ownership documents are available on the page.");
            }
            // logger.API_Call_Status = "Failed"
        }
        // logger.Response = response._details.statusMessage.execute.execution_path[0].response
        // var parameters = { "data": [logger] }
        // var headers = {};
        // var response_logger = ZDK.Apps.CRM.Connections.invoke("zohocrmall", "https://www.zohoapis.in/crm/v3/Logger", "POST", 2, parameters, headers);
        // console.log(response_logger)
        ZDK.Client.hideLoader();
    }
    ZDK.Client.hideLoader();
}
if (field_name === "Landline_STD_Code" || field_name === "Landline_Number" || field_name === "Landline_City_Name") {


    var landline = ZDK.Page.getField('Landline_Number');
    var city = ZDK.Page.getField("Landline_City_Name");
    var std = ZDK.Page.getField("Landline_STD_Code");
    var landline_val = landline.getValue().replace(/ /g, '');
    landline_val = landline_val.replace("+91", "");
    var city_val = city.getValue();
    //console.log("city_val:" + city_val.name)

    var std_val = std.getValue().toString();
    // std_val = std_val.replace("+91", "");
    var loanid = ZDK.Page.getField("Loan_Application");
    console.log(loanid.getValue())
    //console.log(city_val.name + " " + landline_val + " " + std_val)

    var tele_rgx = /^\d{3,6}-\d{6,10}$/;
    var tele = std_val + '-' + landline_val;
    var std_code = '^\d{3,6}$';
    console.log(tele)
    // if (std_val.match(std_code)) {
    if (tele.match(tele_rgx)) {
        if (city_val.name != null) {
            if (city_val.name && landline_val && std_val) {
                ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
                // var buttonObj = ZDK.Page.getButton('Proceed to Widget');
                // buttonObj.enable();
                var userid = ($Crm.user).id;
                console.log(userid)

                var logger = {};
                logger.API_triggered_user = { "id": userid }

                logger.API = "TELEPHONE";
                logger.Name = "TELEPHONE API Response"
                logger.Loan_Application = { "id": loanid.getValue().id }
                logger.Loan_Application_ID = loanid.getValue().id
                logger.Request_Time = new Date().toLocaleString();
                logger.Application_Number = ZDK.Page.getField("Name").getValue();
                // var parameters = { "execute": { "consent_obtained": true, "details": { "telephone_number": std_val + "-" + landline_val, "city": city_val.name } }, "include": ["execution_path"] };
                // var headers = { "content-type": "application/json", "X-SERVICE-NAME": "ZohoCRM", "X-SERVICE-ORG": "60018094468" };

                var details = { "telephone_number": std_val + "-" + landline_val, "city": city_val.name };
                details = JSON.stringify(details)
                logger = JSON.stringify(logger)
                var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/TELEPHONELANDLINE/actions/execute" }
                var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
                console.log(response)

                response = JSON.parse(response._details.output)
                // console.log(responseobj)
                // if (response._details.statusMessage.execute.execution_status != "failed") {
                if (response.data.execution_status != "failed") {
                    var responseobj = response.data.result
                    var consumername = ZDK.Page.getField('Land_Line_User_Name');
                    consumername.setReadOnly(true);
                    consumername.setValue(responseobj.name);

                } else {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showAlert("Telephone API Failed");
                    /*
                 JIRA ID : CTLZ-29986
                 TYPE.   : Permanent Fix
                 AUTHOR  : M Izzath Suhail
                 DATE    : 08/04/25
                 START
                 */
                    var consumername = ZDK.Page.getField('Land_Line_User_Name');
                    consumername.setValue("");
                    consumername.setReadOnly(true);
                    /*
                  JIRA ID : CTLZ-29986
                  TYPE.   : Permanent Fix
                  AUTHOR  : M Izzath Suhail
                  DATE    : 08/04/25
                  END
                  */
                    var city = ZDK.Page.getField("Landline_City_Name").setValue(null);
                    // logger.API_Call_Status = "Failed"
                }

                ZDK.Client.hideLoader();

            }
        }
    }
    else {
        var consumername = ZDK.Page.getField('Land_Line_User_Name');
        consumername.setReadOnly(false);
        consumername.setValue('');
        // landline = ZDK.Page.getField('Landline_No');
        // landline.setValue('');

        // std = ZDK.Page.getField("Landline_Std_Code");
        // std.setValue('');
        landline.setValue('');
        landline.showError('Enter a valid Landline Number');

        city = ZDK.Page.getField("City_Name");
        if (city != null && city != '') {
            city.setValue('');
        }

        // var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        // buttonObj.disable();
    }


}


if (field_name == "Phone_Number") {
    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });


    var userid = ($Crm.user).id;
    console.log(userid)
    var loanid = ZDK.Page.getField('Loan_Application');
    var type = ZDK.Page.getField('Type_of_Applicant');
    var phone = ZDK.Page.getField('Phone_Number');
    var phone_val = phone.getValue();
    var country_code;
    phone_val = phone_val.replace("+91", "");


    console.log(phone_val.length);
    var pattern = /^[6,7,8,9][0-9]{0,9}$/;

    if (!phone_val.match(pattern)) {

        // console.log("false");
        ZDK.Page.getField("Phone_Number").showError("Kindly enter proper Mobile Number Series");
        var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        if (!empty_data.includes(buttonObj)) {
            buttonObj.disable();
        }


    } else if (phone_val.length == 10) {
        var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        if (!empty_data.includes(buttonObj)) {
            buttonObj.enable();
        }
        var logger = {};
        logger.API_triggered_user = { "id": userid }

        logger.API = "Mobile Authentication (without OTP)";
        logger.Name = "Mobile Authentication (without OTP) Response"
        logger.Loan_Application = { "id": loanid.getValue().id }
        logger.Loan_Application_ID = loanid.getValue().id
        logger.Request_Time = new Date().toLocaleString();
        var details = { "country_code": "91", "mobile": phone_val };
        details = JSON.stringify(details)
        logger = JSON.stringify(logger)
        var final_map = { details_data: details, logger_map: logger, url: "https://phonebridge.zoho.in/bfsibridge/v1/features/MOBILE/actions/execute" }
        var response = ZDK.Apps.CRM.Functions.execute("api_execution", { final_map: encodeURIComponent(JSON.stringify(final_map)) });
        console.log(response)
        response = JSON.parse(response._details.output)
        console.log(response)
        if (response.data.execution_status != "failed") {
            var responseobj = response.data.result
            var consumername = ZDK.Page.getField('Subscriber_Status');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.subscriber_status);
            var consumername = ZDK.Page.getField('Country_Name');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.current_service_provider.country_name);
            var consumername = ZDK.Page.getField('Is_Ported');
            consumername.setReadOnly(true);
            if (responseobj.is_ported) {
                consumername.setValue("Yes");
            }
            else {
                consumername.setValue("No");
            }
            var consumername = ZDK.Page.getField('Network_Name');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.current_service_provider.network_name);
            var consumername = ZDK.Page.getField('Connection_type');
            consumername.setReadOnly(true);
            consumername.setValue(responseobj.connection_type);


        } else {
            landline.showError("Mobile Authentication (without OTP) API Failed");
            // logger.API_Call_Status = "Failed"
        }

        ZDK.Client.hideLoader();
    }
    else {
        var consumername = ZDK.Page.getField('Phone_Number');
        consumername.setReadOnly(false);
        consumername.setValue('');

        consumername.showError('Enter a valid Mobile Number');
        var buttonObj = ZDK.Page.getButton('Proceed to Widget');
        if (!empty_data.includes(buttonObj)) {
            buttonObj.disable();
        }
    }
}

if (field_name == "Enter_type_of_ownership_to_be_uploaded") {

    try {


        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });


        if (ZDK.Page.getField("Enter_type_of_ownership_to_be_uploaded").getValue() != null) {

            // ZDK.Page.getField("Upload_Proof_of_Ownership").setMandatory(true);

            ZDK.Page.getField("Relationship_with_Owner").setMandatory(true);

            if (ZDK.Page.getField("Upload_Proof_of_Ownership")) {

                ZDK.Page.getField("Upload_Proof_of_Ownership").setValue(null);
                ZDK.Page.getField("Upload_Proof_of_Ownership").setMandatory(true);

            }
            try {
                if (ZDK.Page.getField("Upload_Ownership_Proof")) {

                    ZDK.Page.getField("Upload_Ownership_Proof").setValue(null);
                    ZDK.Page.getField("Upload_Ownership_Proof").setMandatory(true);
                }
            } catch (a) {
                console.log(a);
            }

            // New Changes
            if (ZDK.Page.getField("Enter_type_of_ownership_to_be_uploaded").getValue() == "Property tax receipt") {

                ZDK.Page.getField("Property_Number").setValue(null);
                ZDK.Page.getField("Property_Bill_State").setValue(null);
                ZDK.Page.getField("Property_Bill_City").setValue(null);
                ZDK.Page.getField("Property_Address").setValue(null);
                ZDK.Page.getField("Owner_Name").setValue(null);
            }
            else if (ZDK.Page.getField("Enter_type_of_ownership_to_be_uploaded").getValue() == "Electricity Bill") {

                ZDK.Page.getField("Electricity_Customer_ID_No").setValue(null);
                ZDK.Page.getField("Electricity_Service_Provider_Name").setValue(null);
                ZDK.Page.getField("Consumer_Name").setValue(null);
            }


        }
        else {
            if (ZDK.Page.getField("Upload_Proof_of_Ownership")) {

                ZDK.Page.getField("Upload_Proof_of_Ownership").setMandatory(false);
                ZDK.Page.getField("Upload_Proof_of_Ownership").setValue(null);
            }

            if (ZDK.Page.getField("Upload_Ownership_Proof")) {

                ZDK.Page.getField("Upload_Ownership_Proof").setMandatory(false);
                ZDK.Page.getField("Upload_Ownership_Proof").setValue(null);

            }

            ZDK.Page.getField("Relationship_with_Owner").setMandatory(false);

        }
        ZDK.Client.hideLoader();
    } catch (e) {
        console.log(e);
        ZDK.Client.hideLoader();
    }



}
if (field_name == "Verify_OTP") {
    console.log("inside Verify_OTP");
    var otp = ZDK.Page.getField('Verify_OTP');
    var otp_val = otp.getValue();
    var email = ZDK.Page.getField('Official_Email_ID');
    var email_val = email.getValue();
    var loanapp = ZDK.Page.getField('Loan_Application');
    var loanapp_val = loanapp.getValue().id;
    var respon1 = ZDK.Apps.CRM.Accounts.fetchById(loanapp_val);
    console.log(respon1);
    console.log(respon1._Application_Stage);
    debugger;
    try {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var parameters = {};
        var headers = {};
        var query = "select Email_OTP_Request_ID,Email_OTP_Message_ID from Logger where ((API='Email Verification Request OTP' and API_Call_Status='Success') and Email='" + email_val + "') order by Created_Time desc limit 0,1";

        var queryMap = { "select_query": query };
        var parameters = { "select_query": query };
        console.log(parameters)
        var headers = { "content-type": "application/json" };
        // var response = ZDK.Apps.CRM.Connections.invoke("zohocrmall", "https://www.zohoapis.in/crm/v2/coql", "POST", 2, parameters, headers);


        // console.log(response._details.statusMessage.data[0].Email_OTP_Request_ID);

        var Email_OTP_Request_ID;
        try {
            var param_map = { "email_val": email_val };


            var param_map_str = JSON.stringify(param_map);

            rest_param = { "triggered_from": "Employmen_Details.Edit.onChange.BL_Mobile_Number_Validation.POST.Email_OTP_Request_ID", "param_map": encodeURI(param_map_str) }
            headers = {};

            var response = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Employment_Details", rest_param);
            console.log(response)

            var current_data = response._details.output;
            console.log("current_data ", current_data);

            var convert_data = JSON.parse(current_data);

            if (convert_data.error_message == "Empty Response") {

                console.log(convert_data.error_message);

            }
            else if (response._code == "INVALID_DATA") {
                console.log("system failed")
            }

            else if (convert_data.status == "failed") {
                console.log("Function failed")
            }
            else if (convert_data.status == "success") {
                var Email_OTP_Request_ID = convert_data.Email_OTP_Request_ID;
                var Email_OTP_Message_ID = convert_data.Email_OTP_Message_ID;
                console.log("Email_OTP_Request_ID ", Email_OTP_Request_ID);
                console.log("Email_OTP_Message_ID ", Email_OTP_Message_ID);
            }
        } catch (e) {
            console.log(e)
        }

        var req_id = Email_OTP_Request_ID;
        var msg_id = Email_OTP_Message_ID;

        var otp_rgx = /^[0-9]{6}$/;

        if (otp_val.match(otp_rgx)) {
            var userid = ($Crm.user).id;
            console.log(userid)

            var logger = {};
            logger.API_triggered_user = { "id": userid }
            logger.API = "Email Verification Verify OTP";
            logger.Name = "Email Verification Verify OTP API Response"
            logger.Request_Time = new Date().toLocaleString();
            logger.Loan_Application = { "id": loanapp.getValue().id }
            var parameters = {
                "data": {
                    "consent_obtained": true,
                    "details": {
                        "referenceId": msg_id,
                        "otpCode": otp_val
                    }
                },
                "include": ["execution_path"]
            };
            var headers = { "content-type": "application/json", "X-SERVICE-NAME": "ZohoCRM", "X-SERVICE-ORG": "60018094468" };

            var response = ZDK.Apps.CRM.Connections.invoke("bfsibridge", "https://phonebridge.zoho.in/bfsibridge/v1/features/CHOLA_INTERNAL/actions/email_verify_otp", "POST", 2, parameters, headers);
            console.log(response)
            logger.Response_Time = new Date().toLocaleString();
            var responseobj = response._details.statusMessage.data.result
            console.log(responseobj)
            console.log(response._details.statusMessage.data.execution_status);
            if (response._details.statusMessage.data.execution_status != "failed") {
                console.log(response._details.statusMessage.data.execution_path)
                console.log(response._details.statusMessage.data.execution_path[0])
                console.log(response._details.statusMessage.data.execution_path[0].response.response_body)
                result_val = response._details.status
                if (result_val) {
                    ZDK.Client.hideLoader();
                    var verify = ZDK.Page.getField('Email_verification_status');
                    verify.setValue("OTP Verified Successfully");
                    verify.setReadOnly(true);
                    if (stage == "DDE") {
                        ZDK.Page.getField('Official_Email_ID').setReadOnly(true);
                    }
                    ZDK.Client.showMessage('OTP verification successful', { type: 'success' });

                } else {
                    ZDK.Client.hideLoader();
                    ZDK.Client.showMessage('OTP verification failed', { type: 'error' });
                    var verify = ZDK.Page.getField('Email_verification_status');
                    verify.setValue("OTP not verified");
                    verify.setReadOnly(true);
                }
            }
            else {
                ZDK.Client.hideLoader();
                ZDK.Client.showMessage("Please Enter Valid OTP", { type: 'error' });
                otp.showError("Please Enter Valid OTP");
            }
            logger.Response = response._details.statusMessage.data

            var time_Sec = String(response._details.statusMessage.data.execution_path[0].time_taken) / 1000
            logger.Time_Taken = time_Sec + " " + "seconds";
            logger.API_Call_Status = "Success"

            var parameters = { "data": [logger] }
            var headers = {};

            try {
                var param_map = { "parameters": parameters };


                var param_map_str = JSON.stringify(param_map);

                rest_param = { "triggered_from": "Employmen_Details.onChange.BL_Mobile_Number_Validation.logger4.POST", "param_map": encodeURI(param_map_str) }
                headers = {};

                var response = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Employment_Details", rest_param);
                console.log(response)

                var current_data = response._details.output;
                console.log("current_data ", current_data);

                var convert_data = JSON.parse(current_data);

                if (convert_data.error_message == "Empty Response") {

                    console.log(convert_data.error_message);

                }
                else if (response._code == "INVALID_DATA") {
                    console.log("system failed")
                }

                else if (convert_data.status == "failed") {
                    console.log("Function failed")
                }
                else if (convert_data.status == "success") {
                    Logger = convert_data.Logger;
                    console.log("Logger ", Logger);
                }
            } catch (e) {
                console.log(e)
            }

        } else {
            ZDK.Client.hideLoader();
            ZDK.Client.showMessage("Please Enter Valid OTP", { type: 'error' });
        }
        ZDK.Client.hideLoader();
    } catch (e) {
        console.log(e)
        ZDK.Client.hideLoader();
    }
}
// SENPscreen  Entity_Document_Proof


if (field_name === "Entity_Document_Proof") {
    if (ZDK.Page.getField("Entity_Document_Proof").getValue() != null) {
        console.log("Upload")
        ZDK.Page.getField("Upload_Document1").setValue(null);
        ZDK.Page.getField("Upload_Document1").setMandatory(true);
    }
    else {
        ZDK.Page.getField("Upload_Document1").setMandatory(false);
    }
}


if (field_name === "Type_of_Profession" || field_name === "Type_of_Course") {
    if (ZDK.Page.getField("Type_of_Profession").getValue() != null || ZDK.Page.getField("Type_of_Course").getValue() != null) {
        ZDK.Page.getField("Overall_Professional_Experience_In_years").setValue("");
        ZDK.Page.getField("No_of_months").setValue("");
        ZDK.Page.getField("No_of_years").setValue("");
        ZDK.Page.getField("Name_of_Business").setValue("");
        ZDK.Page.getField("Educational_Degree_Proof").setValue(null);
    }
}

if (field_name == "Is_Business_Address_Rented_or_Owned1") {
    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
    try {
        if (ZDK.Page.getField('Is_Business_Address_Rented_or_Owned1').getValue() == "Owned") {

            if (ZDK.Page.getField("Enter_type_of_ownership_to_be_uploaded").getValue() != null) {

                if (ZDK.Page.getField("Upload_Proof_of_Ownership")) {
                    ZDK.Page.getField("Upload_Proof_of_Ownership").setMandatory(true);
                }

                if (ZDK.Page.getField("Upload_Ownership_Proof")) {
                    ZDK.Page.getField("Upload_Ownership_Proof").setMandatory(true);
                }

            }
        }
        else {
            if (ZDK.Page.getField("Upload_Proof_of_Ownership")) {
                ZDK.Page.getField("Upload_Proof_of_Ownership").setMandatory(false);
            }

            if (ZDK.Page.getField("Upload_Ownership_Proof")) {
                ZDK.Page.getField("Upload_Ownership_Proof").setMandatory(false);
            }
        }
    }
    catch (e) {
        console.log(e);
        ZDK.Client.hideLoader();
    }
    ZDK.Client.hideLoader();
}
if (field_name == "Enter_Type_of_Ownership_to_Upload") {

    if (ZDK.Page.getField("Is_business_address_is_Rented_or_Owned").getValue() == "Owned" && ZDK.Page.getField("Enter_Type_of_Ownership_to_Upload").getValue() != null) {

        ZDK.Page.getField("Upload_Ownership_Proof").setMandatory(true);
        ZDK.Page.getField("Relationship_with_Owner").setMandatory(true);
        ZDK.Page.getField("Upload_Ownership_Proof").setValue(null);


    }
    else {
        ZDK.Page.getField("Relationship_with_Owner").setMandatory(false);
        ZDK.Page.getField("Upload_Ownership_Proof").setMandatory(false);

    }
}


if (field_name == "Nature_of_business") {
    console.log("inside Nature_of_business");
    try//Industry		//Nature_of_business	
    {
        ZDK.Page.getField('Industry').setValue(null);
        var empty = [null, ""]
        if (empty.includes(ZDK.Page.getField('Nature_of_business').getValue())) {
            ZDK.Page.getField('Industry').setReadOnly(true);
            ZDK.Page.getField('Industry').setValue(null);
        }
        else {
            ZDK.Page.getField('Industry').setReadOnly(false);
        }

    }
    catch (e) {
        console.log(e);
    }
}
// try {
//     var app_detai = ZDK.Page.getField('Loan_Application').getValue();
//     var app_id = app_detai.id;
//     var respon1 = ZDK.Apps.CRM.Accounts.fetchById(app_id);
//     console.log(app_id);
//     console.log(respon1);
//     // var application = ZDK.Page.getField("Application_Stage");
//     var application_stage = respon1._Application_Stage;
//     console.log("Application Stage:" + application_stage);

//     // App id ----------------------------------

//     var month1 = ZDK.Page.getField('No_of_months1');
//     var year1 = ZDK.Page.getField('No_of_years1');
//     var month_sal_value = month1.getValue();
//     var year_sal_value = year1.getValue();

//     if (application_stage != "DDE") {

//         if (field_name == "No_of_years1") {
//             if (year_sal_value != null && year_sal_value != "") {
//                 if (year_sal_value > 99 || year_sal_value < 0) {
//                     year1.showError("Please enter the correct Year");
//                     ZDK.Page.getField('No_of_years1').setValue("");
//                 } else if (!year_and_month_regex.test(year_sal_value)) {
//                     year1.showError("Alphabets and Special Character Not Allowed");
//                     ZDK.Page.getField('No_of_years1').setValue("");
//                 }
//             }
//         }
//         if (field_name == "No_of_months1") {
//             if (month_sal_value != null && month_sal_value != "") {
//                 if (month_sal_value > 11 || month_sal_value < 0) {
//                     month1.showError("Please enter the correct Month");
//                     ZDK.Page.getField('No_of_months1').setValue("");
//                 } else if (!year_and_month_regex.test(month_sal_value)) {
//                     month1.showError("Alphabets and Special Character Not Allowed");
//                     ZDK.Page.getField('No_of_months1').setValue("");
//                 }
//             }
//         }

//         if (year_sal_value != "" && month_sal_value != "" && year_sal_value != null && month_sal_value != null) {
//             var result = year_sal_value + "." + month_sal_value;
//             ZDK.Page.getField('Total_years_of_Experience1').setValue(result);

//         }
//         // Function added to update the calculate eligibility flag
//         var response = ZDK.Apps.CRM.Functions.execute("Total_Experience_Credit", { id: app_id });


//     } else {

//         if (field_name == "No_of_years1") {
//             if (year_sal_value != null && year_sal_value != "") {
//                 if (year_sal_value > 99 || year_sal_value < 0) {
//                     year1.showError("Please enter the correct Year");
//                     ZDK.Page.getField('No_of_years1').setValue("");
//                 } else if (!year_and_month_regex.test(year_sal_value)) {
//                     year1.showError("Alphabets and Special Character Not Allowed");
//                     ZDK.Page.getField('No_of_years1').setValue("");
//                 }
//             }
//         }
//         if (field_name == "No_of_months1") {
//             if (month_sal_value != null && month_sal_value != "") {
//                 if (month_sal_value > 11 || month_sal_value < 0) {
//                     month1.showError("Please enter the correct Month");
//                     ZDK.Page.getField('No_of_months1').setValue("");
//                     //  save_button.setVisibility(false);
//                 } else if (!year_and_month_regex.test(month_sal_value)) {
//                     month1.showError("Alphabets and Special Character Not Allowed");
//                     ZDK.Page.getField('No_of_months1').setValue("");
//                     //  save_button.setVisibility(false);
//                 }
//             }
//         }

//         if (year_sal_value != "" && month_sal_value != "" && year_sal_value != null && month_sal_value != null) {
//             var result = year_sal_value + "." + month_sal_value;
//             ZDK.Page.getField('Total_years_of_Experience1').setValue(result);
//             console.log(ZDK.Page.getField('Total_years_of_Experience1').getValue());
//         }

//     }


//     if (application_stage == "Credit Journey") {
//         var currmonth = ZDK.Page.getField('In_months');
//         var currmonthval = currmonth.getValue();
//         var curryear = ZDK.Page.getField('In_years');
//         var curryearval = curryear.getValue();

//         if (field_name == "In_years") {
//             if (curryearval != null && curryearval != "") {
//                 if (curryearval > 99 || curryearval < 0) {
//                     curryear.showError("Please enter the correct Year");
//                     ZDK.Page.getField('In_years').setValue("");
//                 } else if (!year_and_month_regex.test(curryearval)) {
//                     curryear.showError("Alphabets and Special Character Not Allowed");
//                     ZDK.Page.getField('In_years').setValue("");
//                 }
//             }
//         }
//         if (field_name == "In_months") {
//             if (currmonthval != null && currmonthval != "") {
//                 if (currmonthval > 11 || currmonthval < 0) {
//                     currmonth.showError("Please enter the correct Month");
//                     ZDK.Page.getField('In_months').setValue("");
//                     //  save_button.setVisibility(false);
//                 } else if (!year_and_month_regex.test(currmonthval)) {
//                     currmonth.showError("Alphabets and Special Character Not Allowed");
//                     ZDK.Page.getField('In_months').setValue("");
//                     //  save_button.setVisibility(false);
//                 }
//             }
//         }

//         if (curryearval != "" && currmonthval != "" && curryearval != null && currmonthval != null) {
//             var result = curryearval + "." + currmonthval;
//             ZDK.Page.getField('Months_in_Current_Job').setValue(result);
//             console.log(ZDK.Page.getField('Months_in_Current_Job').getValue());
//         }

//         var totalexp = ZDK.Page.getField('Total_years_of_Experience1').getValue();
//         var totalexp1 = parseFloat(totalexp);
//         var yearscurrjob = ZDK.Page.getField('Months_in_Current_Job').getValue();
//         var yearscurrjob1 = parseFloat(yearscurrjob);

//         if (totalexp != "" && totalexp != null && yearscurrjob != "" && yearscurrjob != null) {
//             if (year_sal_value == 0 && curryearval == 0) {
//                 if (month_sal_value < 10 && currmonthval < 10) {
//                     if (currmonthval > month_sal_value) {
//                         console.log("currmonthval < month_sal_value");
//                         ZDK.Client.showAlert("Years in current job cannot be greater than total years of experience");
//                         ZDK.Page.getField('Months_in_Current_Job').setValue("");
//                         ZDK.Page.getField('In_months').setValue("");
//                         ZDK.Page.getField('In_years').setValue("");
//                         return false;
//                     }
//                 } else if (month_sal_value <= 10 && currmonthval > 9) {
//                     console.log("month_sal_value < 9");
//                     if (currmonthval < month_sal_value) {
//                         console.log("currmonthval > month_sal_value")
//                         ZDK.Client.showAlert("Years in current job cannot be greater than total years of experience");
//                         ZDK.Page.getField('Months_in_Current_Job').setValue("");
//                         ZDK.Page.getField('In_months').setValue("");
//                         ZDK.Page.getField('In_years').setValue("");
//                         return false;
//                     } else if (month_sal_value == 10 && currmonthval == 11) {
//                         console.log(currmonthval + "****" + month_sal_value)
//                         ZDK.Client.showAlert("Years in current job cannot be greater than total years of experience");
//                         ZDK.Page.getField('Months_in_Current_Job').setValue("");
//                         ZDK.Page.getField('In_months').setValue("");
//                         ZDK.Page.getField('In_years').setValue("");
//                         return false;
//                     }
//                 } else if (year_sal_value == 0 && month_sal_value == 0) {
//                     if (currmonthval > 0) {
//                         ZDK.Client.showAlert("Years in current job cannot be greater than total years of experience");
//                         ZDK.Page.getField('Months_in_Current_Job').setValue("");
//                         ZDK.Page.getField('In_months').setValue("");
//                         ZDK.Page.getField('In_years').setValue("");
//                         return false;
//                     }

//                 }

//             } else if (yearscurrjob1 > totalexp1) {
//                 console.log("yearscurrjob")
//                 console.log("True 2");
//                 ZDK.Client.showAlert("Years in current job cannot be greater than total years of experience");
//                 ZDK.Page.getField('Months_in_Current_Job').setValue("");
//                 ZDK.Page.getField('In_months').setValue("");
//                 ZDK.Page.getField('In_years').setValue("");
//                 return false;
//             }
//         }


//     }
// } catch (e) {
//     console.log(e);
// }

// if (field_name == "Employer_name") {
//     console.log("inside Employer_name");
//     ZDK.Page.getField('Organisation_Name').setReadOnly(false)

//     ZDK.Page.getField('EPFO_Status').setReadOnly(false)
//     ZDK.Page.getField('Match1').setReadOnly(false)
//     ZDK.Page.getField('EPFO_Status').setVisibility(false)
//     ZDK.Page.getField('Match1').setVisibility(false)
//     ZDK.Page.getField('Organisation_Name').setVisibility(false)

//     ZDK.Page.getField('Organisation_Name').setValue("");

// }
// M Izzath Suhail Employer_name Hardstop not showing when the company category CTLZ-66166
if (field_name == "Employer_name" || field_name == "Official_Email_ID") {
    console.log("inside Employer_name1111");
    var loan_app_record = ZDK.Apps.CRM.Accounts.fetchById(ZDK.Page.getField("Loan_Application").getValue().id);
    var loa_id = ZDK.Page.getField("Loan_Application").getValue().id;
    // loan_app_record._Recalculate_eligibility = true;
    // var response = loan_app_record.__update();
    // console.log(response);
    try {
        ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading ...' });
        var param_map = { "loan_id": loa_id };

        var param_map_str = JSON.stringify(param_map);

        rest_param = { "triggered_from": "Employment_details_onchange_edit", "param_map": encodeURI(param_map_str) }
        headers = {};

        var response1 = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Loan_Application", rest_param);

        var current_data = response1._details.output;
        console.log(current_data);


        var convert_data = JSON.parse(current_data);
        console.log(convert_data);
        // Emploment fix OPA/FI/FCU - Start
        if (ZDK.Page.getField("Type_of_Applicant").getValue() === "Applicant") {
            ZDK.Page.getField("Trigger_API").setValue(true);
        }
        // Emploment fix OPA/FI/FCU - End
        ZDK.Client.hideLoader();
    } catch (error) {
        console.log("error in Employer_name and Official_Email_ID");
        console.log(error);
        ZDK.Client.hideLoader();
    }
}
// M Izzath Suhail Employer_name Hardstop not showing when the company category CTLZ-66166
if (field_name == "Months_in_Current_Job") {
    var years = ZDK.Page.getField('Months_in_Current_Job');
    years.setMaxLength(5);
    let a = years.getValue();
    var regex = /^\d{1}$|^\d{2}$/
    if (a != "" && a != null) {
        if (a > 99) {
            years.showError("Please enter valid years");
        }
        else if (a < 0) {
            years.showError("Please enter valid years");
            var btn1 = ZDK.Page.getButton("Proceed to Widget");
            btn1.disable();
        }
        else {
            var btn1 = ZDK.Page.getButton("Proceed to Widget");
            btn1.enable();
        }
    }
    else {
        var btn1 = ZDK.Page.getButton("Proceed to Widget");
        btn1.enable();

    }
}



if (field_name == "Employer_name") {

    console.log("inside Employer_name");
    console.log(ZDK.Page.getField("Employer_name").getValue());
    var empty_values = [null, undefined, ""];
    ZDK.Page.getField("Company_Category").setVisibility(true)
    ZDK.Page.getField("Company_Category").setValue(null)
    //  ZDK.Page.getField("Category").setValue(null);

    // vignesh added
    ZDK.Page.getField("EPFO_Status_Code").setValue(null);
    // vignesh added ends

    if (!empty_values.includes(ZDK.Page.getField("Employer_name").getValue())) {
        // debugger
        let Employer_Name = ZDK.Page.getField("Employer_name").getValue()
        if (Employer_Name?.id) {
            let get_record = ZDK.Apps.CRM.Employer_Master.fetchById(Employer_Name?.id)
            if (get_record?.Company_Category) {
                ZDK.Page.getField("Company_Category").setValue(get_record.Company_Category)

                if (get_record?.Company_Category === "Government") {
                    ZDK.Page.getField("Employer_s_Name").setValue(Employer_Name?.name)
                    ZDK.Page.getField("Verify_OTP").setValue('');
                    // ZDK.Page.getField("Match").setValue(null);
                    ZDK.Page.getField("Official_Email_ID").setValue(null);
                    ZDK.Page.getField("Email_verification_status").setValue(null);
                    ZDK.Page.getField("Organisation_Name").setVisibility(false);
                    ZDK.Page.getField("Match1").setVisibility(false);
                    ZDK.Page.getField("EPFO_Status").setVisibility(false);
                    ZDK.Page.getField("Verify_OTP").setVisibility(false);
                    ZDK.Page.getField("Match").setVisibility(false);
                    ZDK.Page.getField("Resend_OTP").setValue(false);



                    // ZDK.Page.getField("Category").setValue('A');
                } if (get_record?.Company_Category === "Non Government") {
                    // ZDK.Page.getField("EPFO_Triggered").setValue(false)
                    ZDK.Page.getField("EPFO_Triggered").setValue(true)
                    ZDK.Page.getField("Organisation_Name").setVisibility(true);
                    ZDK.Page.getField("Match1").setVisibility(true);
                    ZDK.Page.getField("EPFO_Status").setVisibility(true);
                    ZDK.Page.getField("Verify_OTP").setVisibility(true);
                    ZDK.Page.getField("Match").setVisibility(true);
                    ZDK.Page.getField("Organisation_Name").setValue("");
                    ZDK.Page.getField("Match1").setValue("");
                    ZDK.Page.getField("EPFO_Status").setValue("");
                    // ZDK.Page.getField("Verify_OTP").setValue("");
                    // ZDK.Page.getField("Match").setValue("");
                }
                else {
                    ZDK.Page.getField("EPFO_Triggered").setValue(false)
                    ZDK.Page.getField("Employer_s_Name").setValue(null)

                    // ZDK.Page.getField("Category").setValue(Employer_Name?.Category);
                }
            } else {
                ZDK.Page.getField("Company_Category").setValue(null)
                ZDK.Page.getField("Government_Type").setValue(null)
            }


            if (get_record?.Government_Type) {
                ZDK.Page.getField("Government_Type").setValue(get_record.Government_Type)
            }
        } else {
            ZDK.Page.getField("Company_Category").setValue(null)
            ZDK.Page.getField("Government_Type").setValue(null)
        }

        // Nikil - EPFO

        if (ZDK.Page.getField("Company_Category").getValue() === "Government") {

            ZDK.Page.getField("Government_Type").setVisibility(true)

        } else {
            ZDK.Page.getField("Government_Type").setVisibility(false)
        }

        // Nikil - EPFO

        var record = $Page.record;
        console.log(record._Company_Category);
        var company_category = ZDK.Page.getField('Company_Category').getValue();
        // if (company_category) {
        //     var choice = ZDK.Client.showConfirmation('Employer\'s Name is Changed. Do you want to Change the Employment Details', 'Yes', 'No');
        //     if (choice) {
        //         try {
        //             ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading...' });

        //             ZDK.Page.getField("Emp_Dept_Name").setValue("");
        //             ZDK.Page.getField("Designation").setValue("");
        //             ZDK.Page.getField("Verify_OTP").setValue("");
        //             ZDK.Page.getField("Email_verification_status").setValue("-");
        //             ZDK.Page.getField("Match").setValue("");
        //             ZDK.Page.getField("EPFO_Status").setValue("");
        //             ZDK.Page.getField("Organisation_Name").setValue("");
        //             ZDK.Page.getField("Match1").setValue("");
        //             ZDK.Page.getField("Office_Address_1").setValue("");
        //             ZDK.Page.getField("Office_Address_2").setValue("");
        //             ZDK.Page.getField("Office_Landmark").setValue("");
        //             ZDK.Page.getField("Office_Pin").setValue(null);
        //             ZDK.Page.getField("Office_City").setValue("");
        //             ZDK.Page.getField("Official_Email_ID").setValue("");
        //             ZDK.Page.getField("Office_State").setValue("");
        //             ZDK.Page.getField("Mode_of_Salary").setValue();
        //             ZDK.Page.getField("Monthly_Salary").setValue(null);
        //             ZDK.Page.getField("Total_years_of_experience").setValue(null);
        //             ZDK.Page.getField("Months_in_Current_Job").setValue(null);
        //             // jagatheeswaran Employer name change -start
        //             ZDK.Page.getField("No_of_months1").setValue(null);
        //             ZDK.Page.getField("No_of_years1").setValue(null);
        //             ZDK.Page.getSubform("Employment_Proof").clear();
        //             // jagatheeswaran Employer name change - end
        //             ZDK.Page.getField("Resend_OTP").setValue(false);


        //             if (!empty_values.includes(ZDK.Page.getField("Landline_Number").getValue())) {
        //                 ZDK.Page.getField("Landline_Number").setValue("");
        //                 ZDK.Page.getField("Landline_STD_Code").setValue("");
        //                 ZDK.Page.getField("Landline_City_Name").setValue(null);
        //                 ZDK.Page.getField("Land_Line_User_Name").setValue("");
        //             }

        //             ZDK.Client.hideLoader();
        //         } catch (e) {
        //             console.error(e);
        //             ZDK.Client.hideLoader();
        //         }

        //         if (ZDK.Page.getField("Type_of_Applicant").getValue() === "Applicant") {

        //             ZDK.Page.getField("Choice").setValue(true);
        //             ZDK.Page.getField("Sherlock_trigger").setValue(true);
        //             console.log("trigger API: " + ZDK.Page.getField("Choice").getValue());
        //             var loan_app_record = ZDK.Apps.CRM.Accounts.fetchById(ZDK.Page.getField("Loan_Application").getValue().id);

        //             var loan_type = loan_app_record._Requested_Loan_Amount;
        //             var loan_amount = loan_app_record._Loan_Product_Type;
        //             var emp_type = loan_app_record._Type_of_Employement;
        //             var pan = loan_app_record._Entity_PAN;
        //             var salary = loan_app_record._Monthly_Salary;
        //             var emp_name_lookup = ZDK.Page.getField("Employer_name").getValue();
        //             var emp_name = emp_name_lookup.id;
        //             console.log(JSON.stringify(emp_name_lookup));
        //             console.log(emp_name);
        //             var obligation = loan_app_record._Total_Monthly_Obligation;
        //             var loan_amt = loan_app_record._Requested_Loan_Amount;
        //             var ownership = loan_app_record._Ownership_type;
        //             var com_cat = loan_app_record._Company_Category1;
        //             var employer_name = loan_app_record._Employer_s_Name;
        //             var product = loan_app_record._Product_Program == null ? "" : loan_app_record._Product_Program;
        //             if (com_cat === "Non Government") {
        //                 var parameters = { "pan": pan, "employer_id": emp_name, "monthly_salary": salary, "loan_amt": loan_amt, "product_program": product, "owership": ownership, "obligation": obligation, "company_catgory": com_cat, "app_no": ZDK.Page.getField("Name").getValue() };
        //                 console.log(parameters);
        //                 ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading...' });
        //                 var response = ZDK.Apps.CRM.Functions.execute("opa_foir", { detail: encodeURIComponent(JSON.stringify(parameters)) });
        //                 console.log(response);
        //                 var reject = JSON.parse(response._details.output);
        //                 var rejection_state = reject.rejection_status;
        //                 console.log(rejection_state);
        //                 ZDK.Client.hideLoader();
        //                 if (rejection_state === "true") {
        //                     ZDK.Client.showAlert('Case has been Rejected due to FOIR Rejection.');
        //                     loan_app_record._Rejected = true;
        //                     var Reject_Code;
        //                     try {
        //                         var param_map = { "id": "419602000028932334" };


        //                         var param_map_str = JSON.stringify(param_map);

        //                         rest_param = { "triggered_from": "Employmen_Details.Edit.onChange.years_in_current_job.GET", "param_map": encodeURI(param_map_str) }
        //                         headers = {};

        //                         var response = ZDK.Apps.CRM.Functions.execute("Client_Script_Assistance_Employment_Details", rest_param);
        //                         console.log(response)

        //                         var current_data = response._details.output;


        //                         var convert_data = JSON.parse(current_data);

        //                         if (convert_data.error_message == "Empty Response") {

        //                             console.log(convert_data.error_message);

        //                         }
        //                         else if (response._code == "INVALID_DATA") {
        //                             console.log("system failed")
        //                         }

        //                         else if (convert_data.status == "failed") {
        //                             console.log("Function failed")
        //                         }
        //                         else if (convert_data.status == "success") {
        //                             Reject_Code = convert_data.Reject_Code;
        //                             console.log("Reject_Code ", Reject_Code)

        //                         }

        //                     } catch (e) {
        //                         console.log(e)
        //                         ZDK.Client.hideLoader();
        //                     }




        //                     ZDK.Page.getField("Reject_Code").setValue(Reject_Code)
        //                     loan_app_record._Reject_Code = Reject_Code;
        //                 } else {
        //                     loan_app_record._Rejected = false;
        //                 }
        //                 var owner = loan_app_record._Owner == null ? loan_app_record._Owner_Lookup_Id : loan_app_record._Owner.id;
        //                 var current_user = $Crm.user;
        //                 if (owner == current_user) {
        //                     loan_app_record._Recalculate_eligibility = true;
        //                     var response = loan_app_record.__update();
        //                 }
        //             }
        //         }
        //         var employer = ZDK.Page.getField("Employer_name").getValue();
        //         var parameters = { "loan_id": loan_app_record.id, "employer": employer.id, "Employer_s_Name": "" };
        //         //console.log(encodeURIComponent(JSON.stringify(parameters)));
        //         var response = ZDK.Apps.CRM.Functions.execute("update_employer_name", { details: encodeURIComponent(JSON.stringify(parameters)) }); try {
        //             ZDK.Page.getSubform('Employment_Proof').setValues([]);
        //         } catch (e) {
        //             throw e
        //         }
        //         //console.log(response)
        //     }
        // } else {
        //     ZDK.Page.getField("Emp_Dept_Name").setValue("");
        //     ZDK.Page.getField("Designation").setValue("");
        //     ZDK.Page.getField("Verify_OTP").setValue("");
        //     ZDK.Page.getField("Email_verification_status").setValue("-");
        //     ZDK.Page.getField("Match").setValue("");
        //     ZDK.Page.getField("EPFO_Status").setValue("");
        //     ZDK.Page.getField("Organisation_Name").setValue("");
        //     ZDK.Page.getField("Match1").setValue("");
        //     ZDK.Page.getField("Office_Address_1").setValue("");
        //     ZDK.Page.getField("Office_Address_2").setValue("");
        //     ZDK.Page.getField("Office_Landmark").setValue("");
        //     ZDK.Page.getField("Office_Pin").setValue(null);
        //     ZDK.Page.getField("Office_City").setValue("");
        //     ZDK.Page.getField("Office_State").setValue("");
        //     ZDK.Page.getField("Mode_of_Salary").setValue();
        //     ZDK.Page.getField("Monthly_Salary").setValue(null);
        //     ZDK.Page.getField("Total_years_of_experience").setValue(null);
        //     ZDK.Page.getField("Months_in_Current_Job").setValue(null);
        //     ZDK.Page.getField("Category").setValue("A");
        //     ZDK.Page.getField("Resend_OTP").setValue(false);
        //     ZDK.Page.getField("Official_Email_ID").setValue("");
        //     if (!empty_values.includes(ZDK.Page.getField("Landline_Number").getValue())) {
        //         ZDK.Page.getField("Landline_Number").setValue("");
        //         ZDK.Page.getField("Landline_City_Name").setValue(null);
        //         ZDK.Page.getField("Landline_STD_Code").setValue("");
        //         ZDK.Page.getField("Land_Line_User_Name").setValue("");
        //     }
        //     ZDK.Page.getSubform('Employment_Proof').setValues([]);
        // }
        if (ZDK.Page.getField("Type_of_Applicant").getValue() === "Applicant") {
            var loan_app_record = ZDK.Apps.CRM.Accounts.fetchById(ZDK.Page.getField("Loan_Application").getValue().id);
            let application_cibil_score = loan_app_record.Applicant_Consumer_Cibil_Score
            console.log("loan_app_record", loan_app_record, application_cibil_score, company_category);
            if (company_category && company_category !== "Government" && ["-1", -1].includes(application_cibil_score)) {
                ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading...' });
                ZDK.Apps.CRM.Functions.execute("update_employment_details", { "company_category": company_category, "employer_id": ZDK.Page.getField("Employer_name").getValue().id, "employer_name": ZDK.Page.getField("Employer_name").getValue().name, record_id: $Page?.record?.id });
                ZDK.Client.hideLoader();
                ZDK.Client.showAlert("System Reject on CIBIL Score norms not met - '-1'.\n Case cannot be proceeded \n Kindly click on 'Okay' button to navigate to Listing Page.");
                // var param_map = { "loan_id": loan_app_record.id, "type_of_rejection": "cibil", "rules": "REJPCSNOHIT", "app_stage_loan": loan_app_record.Application_Stage };
                // var response1 = ZDK.Apps.CRM.Functions.execute("reject_record_create2", param_map);
                var data = { "record_id": loan_app_record?.id, "Reject_Code": "REJPCSNOHIT", "Rejected": true, 'CIBIL': true, "app_id": loan_app_record.Applicant_Record_ID };
                ZDK.Apps.CRM.Functions.execute("reject_record_create", { 'LADATA': encodeURIComponent(JSON.stringify(data)), "rejection_type": "cibil" });
                window.location.replace("https://crmsandbox.zoho.in/crm/uat1o/tab/Accounts")
                // ZDK.Client.navigateTo('record_list', { module: 'Accounts', custom_view_id: '564272000014416891', custom_data: [{ key: "value" }] }, '_self');
            }
        } else {
            // ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading...' });
            var loan_app_record = ZDK.Apps.CRM.Accounts.fetchById(ZDK.Page.getField("Loan_Application").getValue().id);
            var emp_record = ZDK.Apps.CRM.Employment_Details.fetchById($Page?.record?.id);
            let app_record = ZDK.Apps.CRM.Contacts.fetchById(emp_record?.Applicant_details_Lookup_Id)
            console.log("app_recordapp_record", app_record, emp_record);

            var query = `select id,CIBIL_Score_Recent from CIBIL_Details where (Name='${ZDK.Page.getField("Name").getValue()}' and PAN_Number='${app_record.Co_App_PAN_No || app_record.Applicant_PAN_No}')`;

            var queryMap = { "select_query": query };
            var parameters = { "select_query": query };
            console.log(parameters)
            var headers = { "content-type": "application/json" };
            var response = ZDK.Apps.CRM.Connections.invoke("zohocrmall", "https://www.zohoapis.in/crm/v8/coql", "POST", 2, parameters, {});
            if (response?.details?.statusMessage?.data?.length > 0) {
                let CIBIL_Score_Recent = response?.details?.statusMessage?.data?.[0]?.CIBIL_Score_Recent
                if (company_category && company_category !== "Government" && ["-1", -1].includes(CIBIL_Score_Recent)) {
                    ZDK.Client.showLoader({ type: 'page', template: 'spinner', message: 'Loading...' });
                    ZDK.Apps.CRM.Functions.execute("update_employment_details", { "company_category": company_category, "employer_id": ZDK.Page.getField("Employer_name").getValue().id, "employer_name": ZDK.Page.getField("Employer_name").getValue().name, record_id: $Page?.record?.id });
                    // var param_map = { "loan_id": loan_app_record.id, "type_of_rejection": "cibil", "rules": "REJPCSNOHIT", "app_stage_loan": loan_app_record.Application_Stage };
                    // var response1 = ZDK.Apps.CRM.Functions.execute("reject_record_create2", param_map);
                    var data = { "record_id": loan_app_record?.id, "Reject_Code": "REJPCSNOHIT", "Rejected": true, 'CIBIL': true, "app_id": loan_app_record.Applicant_Record_ID };
                    var fun_cr_res = ZDK.Apps.CRM.Functions.execute("reject_record_create", { 'LADATA': encodeURIComponent(JSON.stringify(data)), "rejection_type": "cibil" });
                    ZDK.Client.hideLoader();
                    // ZDK.Client.showAlert('Cibile socre the -1 case on reject check the employer name');
                    ZDK.Client.showAlert("System Reject on CIBIL Score norms not met - '-1'.\n Case cannot be proceeded \n Kindly click on 'Okay' button to navigate to Listing Page.");
                    window.location.replace("https://crmsandbox.zoho.in/crm/uat1o/tab/Accounts")
                    // ZDK.Client.navigateTo('record_list', { module: 'Accounts', custom_view_id: '564272000014416891', custom_data: [{ key: "value" }] }, '_self');
                    // ZDK.UI.freeze(false);
                }
            }
            console.log("responseresponse", response);
        }
    } else {
        ZDK.Page.getField("Organisation_Name").setValue(null)
        ZDK.Page.getField("Match1").setValue(null)
        ZDK.Page.getField("EPFO_Status").setValue(null)
        ZDK.Page.getField("Verify_OTP").setVisibility(false);
        ZDK.Page.getField("Match1").setVisibility(false);
        ZDK.Page.getField("Match").setVisibility(false);
        ZDK.Page.getField("Organisation_Name").setVisibility(false);
        ZDK.Page.getField("EPFO_Status").setVisibility(false);
    }
}

if (field_name == "Employer_s_Name") {
    console.log("inside Employer_s_Name");
    var empty_values = [null, undefined, ""];
    if (!empty_values.includes(ZDK.Page.getField("Employer_s_Name").getValue())) {
        var record = $Page.record;
        console.log(record);
        if (record._Company_Category === ZDK.Page.getField('Company_Category').getValue()) {
            var choice = ZDK.Client.showConfirmation('Employer\'s Name is Changed. Do you want to Change the Employment Details?', 'Yes', 'No');
            if (choice) {
                ZDK.Page.getField("Emp_Dept_Name").setValue("");
                ZDK.Page.getField("Designation").setValue("");
                ZDK.Page.getField("Office_Address_1").setValue("");
                ZDK.Page.getField("Office_Address_2").setValue("");
                ZDK.Page.getField("Office_Landmark").setValue("");
                ZDK.Page.getField("Office_Pin").setValue(null);
                ZDK.Page.getField("Office_City").setValue("");
                ZDK.Page.getField("Office_State").setValue("");
                ZDK.Page.getField("Mode_of_Salary").setValue();
                ZDK.Page.getField("Monthly_Salary").setValue(null);
                ZDK.Page.getField("Total_years_of_experience").setValue(null);
                ZDK.Page.getField("Months_in_Current_Job").setValue(null);
                ZDK.Page.getField("Category").setValue("A");
                if (!empty_values.includes(ZDK.Page.getField("Landline_Number").getValue())) {
                    ZDK.Page.getField("Landline_Number").setValue("");
                    ZDK.Page.getField("Landline_City_Name").setValue(null);
                    ZDK.Page.getField("Landline_STD_Code").setValue("");
                    ZDK.Page.getField("Land_Line_User_Name").setValue("");
                }

                if (ZDK.Page.getField("Type_of_Applicant").getValue() === "Applicant") {
                    ZDK.Page.getField("Sherlock_trigger").setValue(true);
                    ZDK.Page.getField("Choice").setValue(true);
                    //ZDK.Page.getField("Trigger_API").setValue(true);
                }
            }
        } else {
            ZDK.Page.getSubform('Employment_Proof').setValues([]);
            ZDK.Page.getField("Emp_Dept_Name").setValue("");
            ZDK.Page.getField("Designation").setValue("");
            ZDK.Page.getField("Official_Email_ID").setValue("");
            ZDK.Page.getField("Verify_OTP").setValue("");
            ZDK.Page.getField("Email_verification_status").setValue("-");
            ZDK.Page.getField("Match").setValue("");
            ZDK.Page.getField("EPFO_Status").setValue("");
            ZDK.Page.getField("Organisation_Name").setValue("");
            ZDK.Page.getField("Match1").setValue("");
            ZDK.Page.getField("Office_Address_1").setValue("");
            ZDK.Page.getField("Office_Address_2").setValue("");
            ZDK.Page.getField("Office_Landmark").setValue("");
            ZDK.Page.getField("Office_Pin").setValue(null);
            ZDK.Page.getField("Office_City").setValue("");
            ZDK.Page.getField("Office_State").setValue("");
            ZDK.Page.getField("Mode_of_Salary").setValue();
            ZDK.Page.getField("Monthly_Salary").setValue(null);
            ZDK.Page.getField("Total_years_of_experience").setValue(null);
            ZDK.Page.getField("Months_in_Current_Job").setValue(null);
            ZDK.Page.getField("Category").setValue("A");
            ZDK.Page.getField("Resend_OTP").setValue(false);
            if (!empty_values.includes(ZDK.Page.getField("Landline_Number").getValue())) {
                ZDK.Page.getField("Landline_Number").setValue("");
                ZDK.Page.getField("Landline_City_Name").setValue(null);
                ZDK.Page.getField("Landline_STD_Code").setValue("");
                ZDK.Page.getField("Land_Line_User_Name").setValue("");
            }
        }
    }
}
if (field_name == "No_of_years_in_business") {
    var regex1 = /^[0-9]+$/;
    if (ZDK.Page.getField("No_of_years_in_business").getValue() != null && ZDK.Page.getField("No_of_years_in_business").getValue() != "") {
        if (!regex1.test(ZDK.Page.getField("No_of_years_in_business").getValue())) {
            ZDK.Page.getField("No_of_years_in_business").showError("Invalid input.Use only numeric characters.");
        }
    }
}
try {

    //File Change Tracking Code

    var file_upload_fields = ["Educational_Degree_Proof", "HR_Declaration_Letter", "Ownership_Proof", "Upload_Document1", "Upload_Ownership_Proof", "Upload_Proof_of_Ownership", "File_Upload", "Upload_Ownership_Proof", "Upload_Document"];


    if (file_upload_fields.includes(field_name)) {

        ZDK.Page.getField("Files_Changed").setValue(true);
        ZDK.Page.getField("Files_Changed_Add_To_Attachment_Notes").setValue(true);
    }
}
catch (e) {
    console.log(e);
}
