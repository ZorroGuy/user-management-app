string button.Resend_email_otp(String recordid,String emp_rec_status)
{
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","Resend_email_otp");
dmp.put("Name","Resend_email_otp");
// Initial validation
if(isNull(recordid))
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message","Record ID cannot be null");
	emp.put("action_performed","Resend_email_otp > Initial validation");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	return "Record ID cannot be null";
}
try 
{
	// Get employment record
	employment = zoho.crm.getRecordById("Employment_Details",recordid);
	if(isNull(employment))
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message","Employment record not found");
		emp.put("action_performed","Resend_email_otp > Employment record fetch");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		return "Employment record not found";
	}
	// Get loan and applicant details safely
	loan_app = ifNull(employment.getJSON("Loan_Application"),Map());
	app_det = ifNull(employment.getJSON("Applicant_details"),Map());
	loanid = ifNull(loan_app.getJSON("id"),"");
	app_id = ifNull(app_det.getJSON("id"),"");
	// Get applicant details
	applicants = zoho.crm.getRecordById("Contacts",app_id);
	if(isNull(applicants))
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message","Applicant record not found");
		emp.put("action_performed","Resend_email_otp > Applicant record fetch");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		return "Applicant record not found";
	}
	if(applicants.get("Applicants_Type") == "Co-applicant")
	{
		personal_email = applicants.get("Personal_Email_ID");
	}
	else
	{
		personal_email = applicants.get("Primary_Applicant_Email");
	}
	if(applicants.get("Applicants_Type") == "Co-applicant")
	{
		mobile_no = applicants.get("Mobile_No");
	}
	else
	{
		mobile_no = applicants.get("Primary_Applicant_Phone");
	}
	mobile_no = mobile_no.subString(3,mobile_no.length());
	info "Personal Email--->" + personal_email;
	// Update employment status if needed
	try 
	{
		app = zoho.crm.getRecordById("Contacts",app_id);
		emp_rec_status = ifNull(app.getJSON("Employment_Details_Record_Status"),0);
		if(emp_rec_status.toLong() != 2)
		{
			ump = Map();
			ump.put("Employment_Details_Record_ID",recordid);
			ump.put("Employment_Details_Record_Status",1);
			l_data = Map();
			l_data.put("ump_map",ump);
			upresp = zoho.crm.updateRecord("Contacts",app_id,ump);
			l_data.put("upresp_value",upresp);
		}
	}
	catch (error)
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",error.toString());
		emp.put("action_performed","Resend_email_otp > Employment status update");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		return "Error updating employment status";
	}
	// Get email and validate
	email = employment.get("Official_Email_ID");
	if(isNull(email))
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message","Email not found");
		emp.put("action_performed","Resend_email_otp > Email validation");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		return "Email not found";
	}
	// Duplicate email check
	//         try
	//         {
	//             loan_application_id = loanid;
	//             applicant_id = app_id;
	//             official_Email_ID = email;
	//             type_of_Applicant = employment.get("Type_of_Applicant");
	//             la_app_id = loan_application_id;
	//             respon1 = zoho.crm.getRecordById("Accounts",loan_application_id);
	//             app_email = respon1.get("Entity_Email");
	//             info app_email;
	//             respon = zoho.crm.getRelatedRecords("Contacts","Accounts",la_app_id);
	//             emprespon = zoho.crm.getRelatedRecords("Employment_Details","Accounts",la_app_id);
	//             for each response in respon
	//             {
	//                 co_applicant_email = response.get("Personal_Email_ID");
	//                 co_applicant_name = response.get("Full_Name");
	//                 info "applicant-email: " + app_email + " " + "Co-applicant email: " + co_applicant_email + "co-applicant name:" + co_applicant_name + "type of applicant:" + type_of_Applicant;
	//                 if(app_email.toLowerCase() == official_Email_ID.toLowerCase() && (type_of_Applicant == "Co-applicant" || type_of_Applicant == "Guarantor"))
	//                 {
	//                     return "Already Existing Email ID !";
	//                 }
	//                 else if(co_applicant_email != null)
	//                 {
	//                     coapp_name1 = response.get("Full_Name");
	//                     if(co_applicant_email.toLowerCase() == official_Email_ID.toLowerCase() && co_applicant_name != coapp_name1)
	//                     {
	//                         return "Already Existing Email ID !";
	//                     }
	//                 }
	//             }
	//             for each emp_rec in emprespon
	//             {
	//                 empEmail = emp_rec.get("Official_Email_ID");
	//                 if(empEmail != null)
	//                 {
	//                     if(empEmail.toLowerCase() == official_Email_ID.toLowerCase() && (type_of_Applicant == "Co-applicant" || type_of_Applicant == "Guarantor"))
	//                     {
	//                         return "Already Existing Email ID !";
	//                     }
	//                 }
	//             }
	//         }
	//         catch(e)
	//         {
	//             info e;
	//             emp = Map();
	//             emp.put("details",dmp);
	//             emp.put("error_message",error.toString());
	//             emp.put("action_performed","Resend_email_otp > Existing email validation");
	//             info emp;
	//             info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	//             return "Error during email validation";
	//         }
	// Check OTP timer
	getEmail = zoho.crm.searchRecords("Configuration_Module","(Name:equals:OTP_Timer_Email)");
	Enum = getEmail.getJSON("Value");
	min_left = "";
	resend_flag = false;
	query = "select id,Created_Time from Logger where (((Loan_Application_ID='" + loanid + "' and Name='Email Verification Request OTP API') and API_Call_Status='Success') and Applicant_ID='" + app_id + "') order by Created_Time desc";
	queryMap = Map();
	queryMap.put("select_query",query);
	resp = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v8/coql"
		type :POST
		parameters:queryMap.toString()
		connection:"zohocrmall"
	];
	if(resp.size() > 0)
	{
		otp_time = resp.get("data").get(0).get("Created_Time").subString(11,19);
		otp_date = resp.get("data").get(0).get("Created_Time").subString(0,10);
		month = {"01":"Jan","02":"Feb","03":"Mar","04":"Apr","05":"May","06":"Jun","07":"Jul","08":"Aug","09":"Sep","10":"Oct","11":"Nov","12":"Dec"};
		otp_date = otp_date.toList("-").get(2) + "-" + month.get(otp_date.toList("-").get(1)) + "-" + otp_date.toList("-").get(0);
		current_time = zoho.currenttime;
		current_date = current_time.subString(0,11);
		current_time = current_time.subString(11,20);
		if(otp_date.equalsIgnoreCase(current_date))
		{
			if(otp_time.subString(0,2).equalsIgnoreCase(current_time.subString(1,3)))
			{
				current = current_time.subString(4,6).toNumber();
				otp = otp_time.subString(3,5).toNumber();
				min_left = Enum.toNumber() - (current - otp.abs());
				if(current - otp.abs() > Enum.toNumber())
				{
					resend_flag = true;
				}
				else
				{
					resend_flag = false;
				}
			}
			else
			{
				resend_flag = true;
			}
		}
		else
		{
			resend_flag = true;
		}
	}
	else
	{
		resend_flag = true;
	}
}
catch (error)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",error.toString());
	emp.put("action_performed","Resend_email_otp > Employment record fetch");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	return "Error fetching employment record";
}
// Send OTP if allowed
if(resend_flag)
{
	loan_rec = zoho.crm.getRecordById("Accounts",loanid);
	proceed = false;
	name = employment.get("Applicant_details").get("name");
	category = employment.get("Company_Category");
	employer = employment.get("Employer_name").get("name");
	app_no = employment.get("Name");
	update_map = Map();
	response_map = Map();
	error_message = "";
	header_data = Map();
	header_data.put("X-SERVICE-NAME","ZohoCRM");
	header_data.put("X-SERVICE-ORG","60018094468");
	info header_data;
	template_id = standalone.fetch_bridge_details("Email","CSEL_AGENCY_OTP_GENERATON_AND_VERIFICATION","Template");
	key_value = standalone.fetch_bridge_details("Email","CSEL_AGENCY_OTP_GENERATON_AND_VERIFICATION","Key");
	details = Map();
	details.put("templateId",template_id);
	details.put("ProductName","Traditional");
	details.put("CustomerName",loan_rec.get("Lead_First_Name") + " " + loan_rec.get("Lead_Last_Name"));
	details.put("subject","Official Email ID Verification");
	details.put("fromCode","NOREPLY");
	details.put("keyId",app_no);
	details.put("userType","Email");
	emailList = List();
	emailList.add(email);
	details.put("toMailId",emailList);
	execute = Map();
	execute.put("consent_obtained",true);
	execute.put("details",details);
	lt = List();
	lt.add("execution_path");
	body = Map();
	body.put("data",execute);
	body.put("include",lt);
	info body;
	loggermap = Map();
	loggermap.put("Request_Time",zoho.currenttime);
	response = invokeurl
	[
		url :"https://phonebridge.zoho.in/bfsibridge/v1/features/CHOLA_INTERNAL/actions/send_email_otp"
		type :POST
		parameters:body.toString()
		headers:header_data
		connection:"bfsibridgeusingoauth"
		content-type:"application/json"
	];
	info response;
	loggermap.put("Response_Time",zoho.currenttime);
	loggermap.put("API","Email Verification Request OTP");
	loggermap.put("Name","Email Verification Request OTP API");
	loggermap.put("Loan_Application",{"id":loanid});
	loggermap.put("Loan_Application_ID",loanid);
	app_id = employment.get("Applicant_details").get("id");
	loggermap.put("Applicant_ID",app_id);
	loggermap.put("Applicant",{"id":app_id});
	loggermap.put("Response",response);
	loggermap.put("Application_Number",app_no);
	loggermap.put("Email",email);
	loggermap.put("Deluge_Function_Name","Resend_email_otp_emp : Standalone");
	if(response.get("data").get("execution_status") == "executed")
	{
		loggermap.put("API_Call_Status","Success");
		info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
		loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
		resquest_val = response.get("data").get("execution_path").get(0).get("response").get("response_body").toMap();
		//             info resquest_val.get("response_body").get("requestId");
		info resquest_val.get("data").get("list").get("msgId");
		info resquest_val.get("data").get("list").get("request_id");
		loggermap.put("Email_OTP_Message_ID",resquest_val.get("data").get("list").get("msgId"));
		loggermap.put("Email_OTP_Request_ID",resquest_val.get("data").get("list").get("request_id"));
		update_map.put("Email_verification_status","OTP Sent");
		error_message = "Email sent OTP successfully!";
		info zoho.crm.updateRecord("Employment_Details",recordid,update_map,{"trigger":{"workflow"}});
		proceed = true;
	}
	else
	{
		loggermap.put("API_Call_Status","Failed");
		error_message = "Email OTP API Failed";
	}
	info zoho.crm.createRecord("Logger",loggermap);
	//// Prevent EPFO verification trigger on Resend OTP BY SHRI SHARANG D
	proceed = false;
	// SHRI 
	// EPFO verification
	epfo_status = employment.get("EPFO_Status");
	info "EPFO_STATUS--->" + epfo_status;
	if(isNull(epfo_status))
	{
		//proceed = true;  
		proceed = false;
		// shri sharang  stopping resend otp api 
	}
	else
	{
		proceed = false;
	}
	if(loan_rec.get("Application_Stage") == "Credit Journey")
	{
		proceed = false;
	}
	info "Proceed--->" + proceed;
	if(proceed)
	{
		emp = zoho.crm.getRecordById("Employment_Details",recordid);
		primary_name = emp.get("Primary_Name");
		employer = emp.get("Employer_name");
		info employer;
		info primary_name;
		epfo = false;
		entity_id = "";
		company_name = "";
		if(category.equalsIgnoreCase("Non government"))
		{
			if(employer.get("name").equalsIgnoreCase("Others"))
			{
				company = zoho.crm.getRecordById("Employer_Search",primary_name.get("id"));
				info company;
				if(company.get("Epf_active") == "true")
				{
					entity_id = company.get("Entity_ID");
					epfo = true;
					company_name = company.get("Name");
				}
			}
			else
			{
				company_name = employer.get("name");
				epfo = true;
			}
		}
		// 		epfo = false;
		if(epfo)
		{
			// 			header_data = Map();
			// 			header_data.put("X-SERVICE-NAME","ZohoCRM");
			// 			header_data.put("X-SERVICE-ORG","60018094468");
			// 			info header_data;
			// 			details = Map();
			// 			details.put("uans",Map());
			// 			if(entity_id != "")
			// 			{
			// 				details.put("entity_id",entity_id);
			// 			}
			// 			else
			// 			{
			// 				details.put("entity_id","");
			// 			}
			// 			details.put("employer_name",company_name);
			// 			details.put("employee_name",name);
			// 			details.put("email_id",personal_email);
			// 			details.put("mobile",mobile_no);
			// 			details.put("pdf",true);
			// 			execute = Map();
			// 			execute.put("consent_obtained",true);
			// 			execute.put("details",details);
			// 			lt = List();
			// 			lt.add("execution_path");
			// 			body = Map();
			// 			body.put("data",execute);
			// 			body.put("include",lt);
			// 			info body;
			// 			loggermap = Map();
			// 			loggermap.put("Request_Time",zoho.currenttime);
			// 			response = invokeurl
			// 			[
			// 				url :"https://phonebridge.zoho.in/bfsibridge/v1/features/EMPLOYMENTVERIFICATIONADVANCED/actions/execute"
			// 				type :POST
			// 				parameters:body.toString()
			// 				headers:header_data
			// 				connection:"bfsibridgeusingoauth"
			// 				content-type:"application/json"
			// 			];
			// 			info response;
			// 			loggermap.put("Response_Time",zoho.currenttime);
			// 			loggermap.put("API","Employment Verification Advanced");
			// 			loggermap.put("Name","Employment Verification Advanced");
			// 			loggermap.put("Loan_Application",{"id":loanid});
			// 			loggermap.put("Loan_Application_ID",loanid);
			// 			app_id = employment.get("Applicant_details").get("id");
			// 			loggermap.put("Applicant_ID",app_id);
			// 			loggermap.put("Applicant",{"id":app_id});
			// 			loggermap.put("Response",response);
			// 			loggermap.put("Application_Number",app_no);
			// 			loggermap.put("Email",email);
			// 			info response;
			// 			if(response.get("status") == "error")
			// 			{
			// 				loggermap.put("API_Call_Status","Failed");
			// 			}
			// 			else if(response.get("data").get("execution_status") == "executed")
			// 			{
			// 				info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
			// 				loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			// 				resquest_val = response.get("data").get("result");
			// 				if(resquest_val.get("name_lookup").get("is_employed") && resquest_val.get("name_lookup").get("is_recent"))
			// 				{
			// 					info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
			// 					loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			// 					resquest_val = response.get("data").get("result");
			// 					if(resquest_val.get("name_lookup").get("is_employed") && resquest_val.get("name_lookup").get("is_recent"))
			// 					{
			// 						update_map.put("Match1","Yes");
			// 						update_map.put("EPFO_Status","EPFO Active");
			// 						update_map.put("Organisation_Name",resquest_val.get("name_lookup").get("organization_name"));
			// 						update_map.put("EPFO_Link1",resquest_val.get("pdf_link"));
			// 					}
			// 					else
			// 					{
			// 						update_map.put("Match1","No");
			// 						update_map.put("EPFO_Status","EPFO not active for this company");
			// 						update_map.put("Organisation_Name",resquest_val.get("name_lookup").get("organization_name"));
			// 						update_map.put("EPFO_Link1",resquest_val.get("pdf_link"));
			// 					}
			// 				}
			// 				else
			// 				{
			// 					loggermap.put("API_Call_Status","Failed");
			// 				}
			// 				info zoho.crm.createRecord("Logger",loggermap);
			//Sandhya - for EPFO - CTLZ-49590- code start 
			if(applicants.get("Applicants_Type") == "Applicant")
			{
				panno = applicants.get("Applicant_PAN_No");
			}
			else if(applicants.get("Applicants_Type") == "Co-applicant")
			{
				panno = applicants.get("Co_App_PAN_No");
			}
			header_data = Map();
			header_data.put("Content-Type","application/json");
			header_data.put("Authorization",standalone.get_api_token("ustgapig"));
			header_data.put("x-async-service",true);
			/*header_data.put("Authorization","Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJBUElNQU5BR0VSIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJmMm5aNjIwYktyb19vdTg5OW9PM2QxNmxaaDBhIiwibmJmIjoxNjczOTQ4NTI4LCJhenAiOiJmMm5aNjIwYktyb19vdTg5OW9PM2QxNmxaaDBhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cL3VzdGdhcGkuY2hvbGEubXVydWdhcHBhLmNvbTo0NDNcL29hdXRoMlwvdG9rZW4iLCJleHAiOjg4MDczOTQ4NTI4LCJpYXQiOjE2NzM5NDg1MjgsImp0aSI6ImMzYWQ4YWYzLWM5M2MtNGRhNi05NzNkLTUwMDQ5ZjcyN2JhNSJ9.B7w9M3nNa6no4oLoj5BJv7LpGyFfu5mLL3SGuA8WjHOGGxE-MBpF6KXq5wxgxpC-e7ig1RLhMk8GnRPl5cfGFvt_5jlC6RqsNFx2zmuZLzJCZq2WSMEbXum9r9zgT_MWeAmOQtkXrlzbrbhqJcUhlGlfDZfknbzWFg_1ngErr3yq9FvyIrSbVXoszM9xY7J6CXjekinAEZcsMa0GkKZTp-6Rj80VNCmqwA8wukgC1BQkgHA2WdQTWIYAaoibnbOg_WokNhjTRCuL6JqGEt8c6BuYZhuj8Q5k8NvUj_VhbXFfMGeW7GP6_KLHvcrbAK0r3WMbXj1cu-2Y6E8RKRdM8w");*/
			// 			header_data.put("Authorization","Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJ2b3E5aXNlX0tZNDVTZUtoRzJQNjR0XzZ5UXNhIiwibmJmIjoxNzQ5NDY5Njg3LCJhenAiOiJ2b3E5aXNlX0tZNDVTZUtoRzJQNjR0XzZ5UXNhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cL2NhcGkuY2hvbGEubXVydWdhcHBhLmNvbTo0NDNcL29hdXRoMlwvdG9rZW4iLCJleHAiOjE3ODEwMjcyODcsImlhdCI6MTc0OTQ2OTY4NywianRpIjoiYzVhYzk5MDgtNTM0Yy00NDgyLTg5MmUtMmRhMzlkNGI5NTBiIn0.Kq-XQS7NBp_yV1a8RniUdENV0g498JMfmI2ARz2vdFKqElHTSV7nHiPnz8Y3n2bszeZd1PVQLHvU2O29gnY44lOrtoWkK_mYb2etQ2k7TtKb_Rs5e6U5xerBaWQWQ5-OsUINjRE2v7uIgQTJ4lOkLnGCIvgXI0tkHRSTjR-qkm8n18OHQXQF7huevje25mKVBtGdxW0xrhYTk4CM03F6T3xR1r_ROGD6ZAgHSB4xbWL2tNtlfho9rqjY87Qcyx6QLHcYXFQW1Aqfb3YZKJHAfiRhWs_6FKfwXtVZbuy-yQ-7UhP1l611JcL0Rkv847-jnccBuDUYhb0A2_avacLuGw");
			// 			header_data.put("Authorization","Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJUSlpsU2RwRHlITDlVdG1WRTd2M2VTMEQ5Y3dhIiwibmJmIjoxNzc2NDA2Nzg5LCJhenAiOiJUSlpsU2RwRHlITDlVdG1WRTd2M2VTMEQ5Y3dhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cLzEwLjkuNDcuMzY6OTQ0NFwvb2F1dGgyXC90b2tlbiIsImV4cCI6MTgwNzk2NDM4OSwiaWF0IjoxNzc2NDA2Nzg5LCJqdGkiOiI1YjJiYTJlOS02MTBhLTQyYjItOTExYy04NWE1YzBkOTEyZDcifQ.ViUaFm3-xbxN7E8UNyvDQD2aNPUW4YZK7DZEGr5BKOePhFxO3F0gmWOVLhkxK1_Ze7obZWMGPy4vdd9hLMRsXi12q3_3tlqLnVGLRwMYhVW3paXO6lQvZxcQJ-Pl-QL2MsSUe2TDSyrhmwi6S-BdVszH9jC1kFo9qZEyXA3sJ7ycyEBs5qD4tWe3zxUuimtaB1HRdZlPL6gXgdyghqXilWb9SmKwBgwyJ_7h6dtz1srcyy5FGw0poaFqMM6JZydkSOMx_1r3pQ6U4rhpAzsQqF6CWH4RGil7pJlgkigK052ubTC2UYahH7Wc-kadhpzVLk2H9WI-TNE25T9tfP9wZw");
			info header_data;
			requestBody = Map();
			if(entity_id != "")
			{
				details.put("entityId",entity_id);
			}
			else
			{
				requestBody.put("entityId","");
			}
			official_email_id = email;
			requestBody.put("employerName",company_name);
			requestBody.put("employeeName",name);
			// 			requestBody.put("emailId",personal_email);
			requestBody.put("emailId",official_email_id);
			//added by Shri Sharang 
			requestBody.put("uans","");
			requestBody.put("mobile",mobile_no);
			requestBody.put("consent","Y");
			requestBody.put("pdf",true);
			requestBody.put("runPanFlow",true);
			requestBody.put("pan",panno);
			requestBody.put("showFailures",true);
			info requestBody;
			response = invokeurl
			[
				url :"https://ustgapig.chola.murugappa.com/karzaapi/1.0.0/v2/employment-verification-advanced"
				type :POST
				parameters:requestBody.toString()
				headers:header_data
			];
			// 			response = invokeurl
			// 			[
			// 				url :"https://capig.chola.murugappa.com/karzaapi/1.0.0/v2/employment-verification-advanced"
			// 				type :POST
			// 				parameters:requestBody.toString()
			// 				headers:header_data
			// 			];
			info response;
			requestBody.put("Employment_Details",recordid);
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","Employment Verification Advanced");
			loggermap.put("Name","Employment Verification Advanced");
			loggermap.put("Loan_Application",{"id":loanid});
			loggermap.put("Loan_Application_ID",loanid);
			app_id = employment.get("Applicant_details").get("id");
			loggermap.put("Applicant_ID",app_id);
			loggermap.put("Applicant",{"id":app_id});
			loggermap.put("Response",response);
			loggermap.put("Request",requestBody);
			loggermap.put("Application_Number",app_no);
			loggermap.put("Email",email);
			info response;
			if(response.get("status") == "200")
			{
				loggermap.put("API_Call_Status","Success");
				loggermap.put("Call_ID",response.get("requestId"));
				zoho.crm.updateRecord("Employment_Details",recordid,{"EPFO_Status_Code":null});
				// 				updateyears = false;
				// 				loggermap.put("API_Call_Status","Success");
				// 				resquest_val = response.get("result");
				// 				if(resquest_val.get("summary").get("nameLookup").get("isUnique") && resquest_val.get("summary").get("nameLookup").get("isLatest"))
				// 				{
				// 					update_map.put("Match1","Yes");
				// 					update_map.put("EPFO_Status","EPFO Active");
				// 					update_map.put("Organisation_Name",resquest_val.get("nameLookup").get("organizationName"));
				// 					update_map.put("EPFO_Link1",resquest_val.get("pdfLink"));
				// 					updateyears = true;
				// 				}
				// 				else
				// 				{
				// 					if(resquest_val.get("summary").get("uanLookup").get("uanNameMatch"))
				// 					{
				// 						update_map.put("Match1","Yes");
				// 						update_map.put("EPFO_Status","EPFO Active");
				// 						updateyears = true;
				// 					}
				// 					else
				// 					{
				// 						update_map.put("Match1","No");
				// 						update_map.put("EPFO_Status","EPFO not active for this company");
				// 					}
				// 					update_map.put("Organisation_Name",resquest_val.get("summary").get("nameLookup").get("organizationName"));
				// 					update_map.put("EPFO_Link1",resquest_val.get("pdfLink"));
				// 				}
				// 				if(updateyears)
				// 				{
				// 					current_date = zoho.currentdate.toList("-");
				// 					current_year = current_date.get(2).toNumber();
				// 					monthlist = {"Jan":1,"Feb":2,"Mar":3,"Apr":4,"May":5,"Jun":6,"Jul":7,"Aug":8,"Sep":9,"Oct":10,"Nov":11,"Dec":12};
				// 					current_month = monthlist.get(current_date.get(1));
				// 					oldest_year = current_year;
				// 					oldest_month = current_month;
				// 					latest_year = 0;
				// 					latest_month = 0;
				// 					for each  uan in resquest_val.get("uan")
				// 					{
				// 						for each  employer in uan.get("employer")
				// 						{
				// 							if(employer.get("startMonthYear") != null && employer.get("startMonthYear") != "")
				// 							{
				// 								employer_joindate = employer.get("startMonthYear").toList("-");
				// 								if(employer_joindate.get(1).toNumber() < oldest_year)
				// 								{
				// 									oldest_year = employer_joindate.get(1).toNumber();
				// 									oldest_month = employer_joindate.get(0).toNumber();
				// 								}
				// 								else if(employer_joindate.get(1).toNumber() == oldest_year && employer_joindate.get(0).toNumber() < oldest_month)
				// 								{
				// 									oldest_month = employer_joindate.get(0).toNumber();
				// 								}
				// 								if(employer_joindate.get(1).toNumber() > latest_year)
				// 								{
				// 									latest_year = employer_joindate.get(1).toNumber();
				// 									latest_month = employer_joindate.get(0).toNumber();
				// 								}
				// 								else if(employer_joindate.get(1).toNumber() == latest_year && employer_joindate.get(0).toNumber() > latest_month)
				// 								{
				// 									latest_month = employer_joindate.get(0).toNumber();
				// 								}
				// 							}
				// 						}
				// 					}
				// 					years_current = current_year - latest_year;
				// 					months_current = 0;
				// 					if(latest_month > current_month)
				// 					{
				// 						months_current = 12 + current_month - latest_month;
				// 						years_current = years_current - 1;
				// 					}
				// 					else
				// 					{
				// 						months_current = current_month - latest_month;
				// 					}
				// 					total_years = current_year - oldest_year;
				// 					total_months = 0;
				// 					if(oldest_month > current_month)
				// 					{
				// 						total_months = 12 + current_month - oldest_month;
				// 						total_years = total_years - 1;
				// 					}
				// 					else
				// 					{
				// 						total_months = current_month - oldest_month;
				// 					}
				// 					update_map.put("In_years",years_current);
				// 					update_map.put("In_months",months_current);
				// 					update_map.put("No_of_years1",total_years);
				// 					update_map.put("No_of_months1",total_months);
				// 				}
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
			}
			info zoho.crm.createRecord("Logger",loggermap);
			//Sandhya - for EPFO - CTLZ-49590- code end 
		}
		else
		{
			update_map.put("EPFO_Status","EPFO not active for this company");
		}
		info update_map;
		info zoho.crm.updateRecord("Employment_Details",recordid,update_map,{"trigger":{"workflow":true}});
	}
}
else
{
	if(min_left.toNumber() > 0)
	{
		return "OTP cannot be resent to Email. Please try again after " + min_left.toString() + " minute";
	}
	else
	{
		return "OTP cannot be resent to Email. Please try again after 1 minute";
	}
}
return error_message;
}
