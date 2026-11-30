string button.Send_email_otp(String recordid)
{
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","Send_email_otp");
dmp.put("Name","Send_email_otp");
try 
{
	// // recordid = param.toMap().get("ids");
	bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
	info zoho.crm.updateRecord("Employment_Details",recordid,{"Employment_ID":recordid},{"trigger":{"workflow"}});
	employment = zoho.crm.getRecordById("Employment_Details",recordid);
	info employment;
	loanid = ifnull(ifnull(employment.getJSON("Loan_Application"),Map()).getJSON("id"),"");
	app_id = ifnull(ifnull(employment.getJSON("Applicant_details"),Map()).getJSON("id"),"");
	//Sivaranjani added the code for the email id changes -- 02/01/2024
	applicants = zoho.crm.getRecordById("Contacts",app_id);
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
		if(mobile_no == null)
		{
			return "Co Applicant mobile number is missing. Please update it.";
		}
	}
	else
	{
		mobile_no = applicants.get("Primary_Applicant_Phone");
		if(mobile_no == null)
		{
			return "Applicant mobile number is missing. Please update it.";
		}
	}
	mobile_no = mobile_no.subString(3,mobile_no.length());
	info "Personal Email--->" + personal_email;
	// 	empl = Map();
	// 	empl.put("Verify_OTP","");
	// 	enter_otp = employment.get("Verify_OTP");
	// 	info "EnterOTP--->" + enter_otp;
	//Sivaranjani ended the code for the email id changes -- 02/01/2024
	emp_rec_status = 0;
	if(app_id.toString().len() > 0)
	{
		l_data = Map();
		try 
		{
			app = zoho.crm.getRecordById("Contacts",app_id);
			emp_rec_status = ifnull(app.getJSON("Employment_Details_Record_Status"),0);
			if(emp_rec_status.toLong() != 2)
			{
				ump = Map();
				ump.put("Employment_Details_Record_ID",recordid);
				ump.put("Employment_Details_Record_Status",1);
				l_data.put("ump_map",ump);
				upresp = zoho.crm.updateRecord("Contacts",app_id,ump);
				l_data.put("upresp_value",upresp);
			}
		}
		catch (error)
		{
			log_data = Map();
			log_data.put("Name","Function Error - Save as Draft - Employment Details (Wizard)");
			log_data.put("Applicant",app_id);
			log_data.put("Loan_Application",loanid);
			log_data.put("Id_of_Record",recordid);
			log_data.put("API","Function Error - 'Send_email_otp'");
			log_data.put("Response",l_data.toString());
			log_data.put("Request",error.toString());
			zoho.crm.createRecord("Logger",log_data);
			emp = Map();
			emp.put("details",dmp);
			emp.put("error_message",error.toString());
			emp.put("action_performed","Send_email_otp > Record updating.");
			info emp;
			info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		}
	}
	try 
	{
		email = employment.get("Official_Email_ID");
		// Duplicate Emial Check
		try 
		{
			loan_application_id = loanid;
			applicant_id = app_id;
			official_Email_ID = email;
			//Verify_OTP = "";
			type_of_Applicant = employment.get("Type_of_Applicant");
			la_app_id = loan_application_id;
			respon1 = zoho.crm.getRecordById("Accounts",loan_application_id);
			app_email = respon1.get("Entity_Email");
			info "App-email--->" + app_email;
			respon = zoho.crm.getRelatedRecords("Contacts","Accounts",la_app_id);
			emprespon = zoho.crm.getRelatedRecords("Employment_Details","Accounts",la_app_id);
			for each  response in respon
			{
				co_applicant_email = response.get("Personal_Email_ID");
				co_applicant_name = response.get("Full_Name");
				info "applicant-email: " + app_email + " " + "Co-applicant email: " + co_applicant_email + "co-applicant name:" + co_applicant_name + "type of applicant:" + type_of_Applicant;
				if(app_email.toLowerCase() == official_Email_ID.toLowerCase() && (type_of_Applicant == "Co-applicant" || type_of_Applicant == "Guarantor"))
				{
					return "Already Existing Email ID !";
				}
				else if(co_applicant_email != null)
				{
					co_appName1 = response.get("Full_Name");
					//if(co_applicant_email.toLowerCase() == official_Email_ID.toLowerCase() && co_applicant_name != co_appName1) commented by Prathiba 
					if(co_applicant_email.toLowerCase() == official_Email_ID.toLowerCase())
					{
						return "Already Existing Email ID !";
					}
				}
			}
			for each  emp_rec in emprespon
			{
				if(recordid != emp_rec.get("id"))
				{
					empEmail = emp_rec.get("Official_Email_ID");
					if(empEmail != null)
					{
						if(empEmail.toLowerCase() == official_Email_ID.toLowerCase() && (type_of_Applicant == "Co-applicant" || type_of_Applicant == "Guarantor"))
						{
							return "Already Existing Email ID !";
						}
					}
				}
			}
		}
		catch (e)
		{
			info e;
			emp = Map();
			emp.put("details",dmp);
			emp.put("error_message",e.toString());
			emp.put("action_performed","Send_email_otp >Email Validation");
			info emp;
			info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		}
		// 	if(App_Emp_Statu.isNull() || App_Emp_Statu.isBlank())
		// 	{
		// 		info zoho.crm.updateRecord("Contacts",app_id,{"Employment_Details_Record_Status":1});
		// 	}
		loan_rec = zoho.crm.getRecordById("Accounts",loanid);
		proceed = false;
		// 	name = app_f_name + " " + app_l_name;
		name = employment.get("Applicant_details").get("name");
		category = employment.get("Company_Category");
		employer = ifnull(employment.get("Employer_name").get("name"),"-");
		app_no = employment.get("Name");
		update_map = Map();
		response_map = Map();
		error_message = "";
		header_data = Map();
		header_data.put("X-SERVICE-NAME","ZohoCRM");
		header_data.put("X-SERVICE-ORG","60023672997");
		info header_data;
		details = Map();
		// 		details.put("email",email);
		// 		details.put("entity_id","");
		// 		details.put("employee_name",name);
		// 		details.put("employer_name",employer);
		// 		details.put("template_id","");
		// 		details.put("template_variables",{"first_name":"","client_name":""});
		// 		details.put("configurations",{"tracker_enabled":true,"expiry_in_minutes":15,"otp_retry_limit":5});
		// 		details.put("notification",{"emails":{email}});
		//CTLZ-39737 start 
		template_id = standalone.fetch_bridge_details("Email","CSEL_AGENCY_OTP_GENERATON_AND_VERIFICATION","Template");
		key_value = standalone.fetch_bridge_details("Email","CSEL_AGENCY_OTP_GENERATON_AND_VERIFICATION","Key");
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
		//CTLZ-39737 end
		//Sivaranjani added the code to empty the Verify_OTP field - 09/01/2024
		// 		details.put("Verify_OTP","");
		//info details;
		execute = Map();
		execute.put("consent_obtained",true);
		execute.put("details",details);
		//info execute;
		lt = List();
		lt.add("execution_path");
		body = Map();
		body.put("data",execute);
		body.put("include",lt);
		info body;
		loggermap = Map();
		loggermap.put("Request_Time",zoho.currenttime);
		// 		response = invokeurl
		// 		[
		// 			url :bfsi_bridge_domain + "/v1/features/EMAILAUTHENTICATIONOTP/actions/request_otp"
		// 			type :POST
		// 			parameters:body.toString()
		// 			headers:header_data
		// 			connection:"bfsibridgeusingoauth"
		// 			content-type:"application/json"
		// 		];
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
		if(response.get("data").get("execution_status") == "executed")
		{
			info "test1";
			loggermap.put("API_Call_Status","Success");
			info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
			loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
			resquest_val = response.get("data").get("execution_path").get(0).get("response").get("response_body").toMap();
			// 			resquest_val = response.get("data").get("execution_path").get(0).get("response").toMap();
			// 			info resquest_val.get("data").get("list").get("msgId");
			// 			info resquest_val.get("data").get("list").get("request_id");
			// 			loggermap.put("Email_OTP_Request_ID",resquest_val.get("data").get("list").get("request_id"));
			// 			//CTLZ-39737 start 
			// 			loggermap.put("Email_OTP_Message_ID",resquest_val.get("data").get("list").get("msgId"));
			// 			//CTLZ-39737 end
			info resquest_val.get("data").get("list").get("msgId");
			info resquest_val.get("data").get("list").get("request_id");
			loggermap.put("Email_OTP_Request_ID",resquest_val.get("data").get("list").get("request_id"));
			//CTLZ-39737 start 
			loggermap.put("Email_OTP_Message_ID",resquest_val.get("data").get("list").get("msgId"));
			//CTLZ-39737 end
			update_map.put("Email_verification_status","OTP Sent");
			//Sivaranjani added
			// 			update_map.put("Verify_OTP","test");
			error_message = "Email sent OTP successfully!";
			update_map.put("Resend_OTP",true);
			update_map.put("Verify_OTP","");
			info zoho.crm.updateRecord("Employment_Details",recordid,update_map);
			proceed = true;
		}
		else
		{
			loggermap.put("API_Call_Status","Failed");
			error_message = "Email OTP API Failed";
		}
		info "Loa" + zoho.crm.createRecord("Logger",loggermap);
		//Sivaranjani added epfo status
		epfo_status = employment.get("EPFO_Status");
		info "EPFO_STATUS--->" + epfo_status;
		if(isNull(epfo_status))
		{
			proceed = true;
		}
		else
		{
			proceed = false;
		}
		info "Proceed--->" + proceed;
		if(loan_rec.get("Application_Stage") == "Credit Journey")
		{
			proceed = false;
		}
		//Sivaranjani ended 
		if(proceed)
		{
			//epfo
			emp = zoho.crm.getRecordById("Employment_Details",recordid);
			info emp;
			primary_name = emp.get("Primary_Name");
			employer = emp.get("Employer_name");
			info "Line 259" + employer;
			info "Line 260" + primary_name;
			epfo = false;
			entity_id = "";
			company_name = "";
			loggermap = Map();
			if(category.equalsIgnoreCase("Non government"))
			{
				if(employer.get("name").equalsIgnoreCase("Others"))
				{
					company = zoho.crm.getRecordById("Employer_Search",primary_name.get("id"));
					info "Line 270" + company;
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
			if(epfo)
			{
				info "True Epfo";
				// 				header_data = Map();
				// 				header_data.put("X-SERVICE-NAME","ZohoCRM");
				// 				header_data.put("X-SERVICE-ORG","60023672997");
				// 				info header_data;
				// 				details = Map();
				// 				details.put("uans",{});
				// 				if(entity_id != "")
				// 				{
				// 					details.put("entity_id",entity_id);
				// 				}
				// 				else
				// 				{
				// 					details.put("entity_id","");
				// 				}
				// 				details.put("employer_name",company_name);
				// 				details.put("employee_name",name);
				// 				//Sivaranjani added the line for the personal mail id - 02/01/2024
				// 				details.put("email_id",personal_email);
				// 				details.put("mobile",mobile_no);
				// 				//Sivaranjani ended the line for the personal mail id - 02/01/2024
				// 				details.put("pdf",true);
				// 				//info details;
				// 				execute = Map();
				// 				execute.put("consent_obtained",true);
				// 				execute.put("details",details);
				// 				//info execute;
				// 				lt = List();
				// 				lt.add("execution_path");
				// 				body = Map();
				// 				body.put("data",execute);
				// 				body.put("include",lt);
				// 				info body;
				// 				loggermap = Map();
				// 				loggermap.put("Request_Time",zoho.currenttime);
				// 				response = invokeurl
				// 				[
				// 					url :bfsi_bridge_domain + "/v1/features/EMPLOYMENTVERIFICATIONADVANCED/actions/execute"
				// 					type :POST
				// 					parameters:body.toString()
				// 					headers:header_data
				// 					connection:"bfsibridgeusingoauth"
				// 					content-type:"application/json"
				// 				];
				// 				info response;
				// 				loggermap.put("Response_Time",zoho.currenttime);
				// 				loggermap.put("API","Employment Verification Advanced");
				// 				loggermap.put("Name","Employment Verification Advanced");
				// 				loggermap.put("Loan_Application",{"id":loanid});
				// 				loggermap.put("Loan_Application_ID",loanid);
				// 				app_id = employment.get("Applicant_details").get("id");
				// 				loggermap.put("Applicant_ID",app_id);
				// 				loggermap.put("Applicant",{"id":app_id});
				// 				loggermap.put("Response",response);
				// 				loggermap.put("Application_Number",app_no);
				// 				loggermap.put("Email",email);
				// 				if(response.get("data").get("execution_status") == "executed")
				// 				{
				// 					info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
				// 					loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				// 					resquest_val = response.get("data").get("result");
				// 					if(resquest_val.get("name_lookup").get("is_employed") && resquest_val.get("name_lookup").get("is_recent"))
				// 					{
				// 						// 					if(resquest_val.get("name_lookup").get("matches").size() > 0)
				// 						// 					{
				// 						// 						confidence = (resquest_val.get("name_lookup").get("matches").get(0).get("confidence") * 100).toString();
				// 						// 						update_map.put("Match1",confidence);
				// 						// 					}
				// 						// 					else
				// 						// 					{
				// 						// 						update_map.put("Match1","0");
				// 						// 					}
				// 						update_map.put("Match1","Yes");
				// 						update_map.put("EPFO_Status","EPFO Active");
				// 						update_map.put("Organisation_Name",resquest_val.get("name_lookup").get("organization_name"));
				// 						update_map.put("EPFO_Link1",resquest_val.get("pdf_link"));
				// 					}
				// 					else
				// 					{
				// 						// 					if(resquest_val.get("name_lookup").get("matches").size() > 0)
				// 						// 					{
				// 						// 						confidence = (resquest_val.get("name_lookup").get("matches").get(0).get("confidence") * 100).toString();
				// 						// 						update_map.put("Match1",confidence);
				// 						// 					}
				// 						// 					else
				// 						// 					{
				// 						// 						update_map.put("Match1","0");
				// 						// 					}
				// 						update_map.put("Organisation_Name",resquest_val.get("name_lookup").get("organization_name"));
				// 						update_map.put("EPFO_Link1",resquest_val.get("pdf_link"));
				// 					}
				// 				}
				// 				else
				// 				{
				// 					loggermap.put("API_Call_Status","Failed");
				// 					// 					error_message = "EPFO API is down from the source, Kindly verify EPFO details from Google or via FCU verification";
				// 				}
				// 				info "loa" + zoho.crm.createRecord("Logger",loggermap);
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
				//header_data.put("Authorization","Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJBUElNQU5BR0VSIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJmMm5aNjIwYktyb19vdTg5OW9PM2QxNmxaaDBhIiwibmJmIjoxNjczOTQ4NTI4LCJhenAiOiJmMm5aNjIwYktyb19vdTg5OW9PM2QxNmxaaDBhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cL3VzdGdhcGkuY2hvbGEubXVydWdhcHBhLmNvbTo0NDNcL29hdXRoMlwvdG9rZW4iLCJleHAiOjg4MDczOTQ4NTI4LCJpYXQiOjE2NzM5NDg1MjgsImp0aSI6ImMzYWQ4YWYzLWM5M2MtNGRhNi05NzNkLTUwMDQ5ZjcyN2JhNSJ9.B7w9M3nNa6no4oLoj5BJv7LpGyFfu5mLL3SGuA8WjHOGGxE-MBpF6KXq5wxgxpC-e7ig1RLhMk8GnRPl5cfGFvt_5jlC6RqsNFx2zmuZLzJCZq2WSMEbXum9r9zgT_MWeAmOQtkXrlzbrbhqJcUhlGlfDZfknbzWFg_1ngErr3yq9FvyIrSbVXoszM9xY7J6CXjekinAEZcsMa0GkKZTp-6Rj80VNCmqwA8wukgC1BQkgHA2WdQTWIYAaoibnbOg_WokNhjTRCuL6JqGEt8c6BuYZhuj8Q5k8NvUj_VhbXFfMGeW7GP6_KLHvcrbAK0r3WMbXj1cu-2Y6E8RKRdM8w");
				// 				header_data.put("Authorization","Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJ2b3E5aXNlX0tZNDVTZUtoRzJQNjR0XzZ5UXNhIiwibmJmIjoxNzQ5NDY5Njg3LCJhenAiOiJ2b3E5aXNlX0tZNDVTZUtoRzJQNjR0XzZ5UXNhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cL2NhcGkuY2hvbGEubXVydWdhcHBhLmNvbTo0NDNcL29hdXRoMlwvdG9rZW4iLCJleHAiOjE3ODEwMjcyODcsImlhdCI6MTc0OTQ2OTY4NywianRpIjoiYzVhYzk5MDgtNTM0Yy00NDgyLTg5MmUtMmRhMzlkNGI5NTBiIn0.Kq-XQS7NBp_yV1a8RniUdENV0g498JMfmI2ARz2vdFKqElHTSV7nHiPnz8Y3n2bszeZd1PVQLHvU2O29gnY44lOrtoWkK_mYb2etQ2k7TtKb_Rs5e6U5xerBaWQWQ5-OsUINjRE2v7uIgQTJ4lOkLnGCIvgXI0tkHRSTjR-qkm8n18OHQXQF7huevje25mKVBtGdxW0xrhYTk4CM03F6T3xR1r_ROGD6ZAgHSB4xbWL2tNtlfho9rqjY87Qcyx6QLHcYXFQW1Aqfb3YZKJHAfiRhWs_6FKfwXtVZbuy-yQ-7UhP1l611JcL0Rkv847-jnccBuDUYhb0A2_avacLuGw");
				// 				header_data.put("Authorization","Bearer eyJ4NXQiOiJOMkpqTWpOaU0yRXhZalJrTnpaalptWTFZVEF4Tm1GbE5qZzRPV1UxWVdRMll6YzFObVk1TlEiLCJraWQiOiJNREpsTmpJeE4yRTFPR1psT0dWbU1HUXhPVEZsTXpCbU5tRmpaalEwWTJZd09HWTBOMkkwWXpFNFl6WmpOalJoWW1SbU1tUTBPRGRpTkRoak1HRXdNQV9SUzI1NiIsImFsZyI6IlJTMjU2In0.eyJzdWIiOiJhcGltYW5hZ2VyIiwiYXV0IjoiQVBQTElDQVRJT04iLCJhdWQiOiJUSlpsU2RwRHlITDlVdG1WRTd2M2VTMEQ5Y3dhIiwibmJmIjoxNzc2NDA2Nzg5LCJhenAiOiJUSlpsU2RwRHlITDlVdG1WRTd2M2VTMEQ5Y3dhIiwic2NvcGUiOiJkZWZhdWx0IiwiaXNzIjoiaHR0cHM6XC9cLzEwLjkuNDcuMzY6OTQ0NFwvb2F1dGgyXC90b2tlbiIsImV4cCI6MTgwNzk2NDM4OSwiaWF0IjoxNzc2NDA2Nzg5LCJqdGkiOiI1YjJiYTJlOS02MTBhLTQyYjItOTExYy04NWE1YzBkOTEyZDcifQ.ViUaFm3-xbxN7E8UNyvDQD2aNPUW4YZK7DZEGr5BKOePhFxO3F0gmWOVLhkxK1_Ze7obZWMGPy4vdd9hLMRsXi12q3_3tlqLnVGLRwMYhVW3paXO6lQvZxcQJ-Pl-QL2MsSUe2TDSyrhmwi6S-BdVszH9jC1kFo9qZEyXA3sJ7ycyEBs5qD4tWe3zxUuimtaB1HRdZlPL6gXgdyghqXilWb9SmKwBgwyJ_7h6dtz1srcyy5FGw0poaFqMM6JZydkSOMx_1r3pQ6U4rhpAzsQqF6CWH4RGil7pJlgkigK052ubTC2UYahH7Wc-kadhpzVLk2H9WI-TNE25T9tfP9wZw");
				header_data.put("Authorization",standalone.get_api_token("ustgapig"));
				header_data.put("x-async-service",true);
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
				//name = "Alan Kirubakar Raj J";
				//personal_email = "alankirubakar@chola.murugappa.com";
				//mobile_no = "9940470337";
				requestBody.put("employerName",company_name);
				requestBody.put("employeeName",name);
				//requestBody.put("emailId",personal_email);commented by Shri for CTLZ-75232
				/*To pass official Email id instead of Personal Email Id*/
				requestBody.put("emailId",official_Email_ID);
				//added by Shri for CTLZ-75232
				requestBody.put("uans","");
				requestBody.put("mobile",mobile_no);
				requestBody.put("consent","Y");
				requestBody.put("pdf",true);
				requestBody.put("runPanFlow",true);
				requestBody.put("pan",panno);
				requestBody.put("showFailures",true);
				info requestBody;
				/*response = invokeurl
				[
					url :"https://ustgapig.chola.murugappa.com/karzaapi/1.0.0/v2/employment-verification-advanced"
					type :POST
					parameters:requestBody.toString()
					headers:header_data
				];*/
				// 				response = invokeurl
				// 				[
				// 					url :"https://capig.chola.murugappa.com/tcselkarzaapi/1.0.0/v2/employment-verification-advanced"
				// 					type :POST
				// 					parameters:requestBody.toString()
				// 					headers:header_data
				// 				];
				response = invokeurl
				[
					url :"https://ustgapig.chola.murugappa.com/karzaapi/1.0.0/v2/employment-verification-advanced"
					type :POST
					parameters:requestBody.toString()
					headers:header_data
				];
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
				if(response.get("status") == "200")
				{
					// 					info "1";
					// 					updateyears = false;
					loggermap.put("API_Call_Status","Success");
					loggermap.put("Call_ID",response.get("requestId"));
					zoho.crm.updateRecord("Employment_Details",recordid,{"EPFO_Status_Code":null});
					// 					resquest_val = response.get("result");
					// 					info resquest_val;
					// 					uan_no = ifnull(resquest_val.get("personalInfo").get("uan"),"");
					// 					update_map.put("UAN_Number",uan_no);
					// 					nameLookup = ifNull(ifNull(resquest_val,Map()).get("summary"),Map()).get("nameLookup");
					// 					if(!isNull(nameLookup) && resquest_val.get("summary").get("nameLookup").get("isUnique") && resquest_val.get("summary").get("nameLookup").get("isLatest"))
					// 					{
					// 						update_map.put("Match1","Yes");
					// 						update_map.put("EPFO_Status","EPFO Active");
					// 						update_map.put("Organisation_Name",resquest_val.get("nameLookup").get("organizationName"));
					// 						update_map.put("EPFO_Link1",resquest_val.get("pdfLink"));
					// 						updateyears = true;
					// 					}
					// 					else
					// 					{
					// 						if(resquest_val.get("summary").containsKey("uanLookup"))
					// 						{
					// 							update_map.put("Organisation_Name",resquest_val.get("nameLookup").get("organizationName"));
					// 							if(resquest_val.get("summary").get("uanLookup").get("matchScore") >= 0.85)
					// 							{
					// 								info "Yes";
					// 								update_map.put("Match1","Yes");
					// 								update_map.put("EPFO_Status","EPFO Active");
					// 								updateyears = true;
					// 							}
					// 							else
					// 							{
					// 								update_map.put("Match1","No");
					// 								update_map.put("EPFO_Status","EPFO not active for this company");
					// 							}
					// 						}
					// 						else
					// 						{
					// 							info "No";
					// 							update_map.put("Organisation_Name",resquest_val.get("nameLookup").get("organizationName"));
					// 							update_map.put("Match1","No");
					// 							update_map.put("EPFO_Status","EPFO not active for this company");
					// 						}
					// 						update_map.put("EPFO_Link1",resquest_val.get("pdfLink"));
					// 					}
					// 					info "2";
					// 					if(updateyears)
					// 					{
					// 						current_date = zoho.currentdate.toList("-");
					// 						// ex date format 11-Feb-2026
					// 						current_year = current_date.get(2).toNumber();
					// 						monthlist = {"Jan":1,"Feb":2,"Mar":3,"Apr":4,"May":5,"Jun":6,"Jul":7,"Aug":8,"Sep":9,"Oct":10,"Nov":11,"Dec":12};
					// 						current_month = monthlist.get(current_date.get(1));
					// 						oldest_year = current_year;
					// 						oldest_month = current_month;
					// 						latest_year = 0;
					// 						latest_month = 0;
					// 						for each  uan in resquest_val.get("uan")
					// 						{
					// 							for each  employer in uan.get("employer")
					// 							{
					// 								if(employer.get("startMonthYear") != null && employer.get("startMonthYear") != "")
					// 								{
					// 									employer_joindate = employer.get("startMonthYear").toList("-");
					// 									if(employer_joindate.get(1).toNumber() < oldest_year)
					// 									{
					// 										oldest_year = employer_joindate.get(1).toNumber();
					// 										oldest_month = employer_joindate.get(0).toNumber();
					// 									}
					// 									else if(employer_joindate.get(1).toNumber() == oldest_year && employer_joindate.get(0).toNumber() < oldest_month)
					// 									{
					// 										oldest_month = employer_joindate.get(0).toNumber();
					// 									}
					// 									if(employer_joindate.get(1).toNumber() > latest_year)
					// 									{
					// 										latest_year = employer_joindate.get(1).toNumber();
					// 										latest_month = employer_joindate.get(0).toNumber();
					// 									}
					// 									else if(employer_joindate.get(1).toNumber() == latest_year && employer_joindate.get(0).toNumber() > latest_month)
					// 									{
					// 										latest_month = employer_joindate.get(0).toNumber();
					// 									}
					// 								}
					// 							}
					// 						}
					// 						years_current = current_year - latest_year;
					// 						months_current = 0;
					// 						if(latest_month > current_month)
					// 						{
					// 							months_current = 12 + current_month - latest_month;
					// 							years_current = years_current - 1;
					// 						}
					// 						else
					// 						{
					// 							months_current = current_month - latest_month;
					// 						}
					// 						total_years = current_year - oldest_year;
					// 						total_months = 0;
					// 						if(oldest_month > current_month)
					// 						{
					// 							total_months = 12 + current_month - oldest_month;
					// 							total_years = total_years - 1;
					// 						}
					// 						else
					// 						{
					// 							total_months = current_month - oldest_month;
					// 						}
					// 						info years_current;
					// 						info months_current;
					// 						info total_years;
					// 						info total_months;
					// 						update_map.put("In_years",years_current.toString());
					// 						update_map.put("In_months",months_current.toString());
					// 						update_map.put("No_of_years1",total_years.toString());
					// 						update_map.put("No_of_months1",total_months.toString());
					// 					}
				}
				else
				{
					loggermap.put("API_Call_Status","Failed");
					// 					error_message = "EPFO API is down from the source, Kindly verify EPFO details from Google or via FCU verification";
				}
				//Sandhya - for EPFO - CTLZ-49590- code end
				info "loa" + zoho.crm.createRecord("Logger",loggermap);
			}
			else
			{
				update_map.put("EPFO_Status","EPFO not active for this company");
			}
			info update_map;
			info zoho.crm.updateRecord("Employment_Details",recordid,update_map,{"trigger":{"workflow"}});
		}
		// 	else{
		// 		return "Email sent";
		// 	}
		return error_message;
	}
	catch (e)
	{
		info e;
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed","Send_email_otp > Generate Email OTP > record updating.");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		return "Error occured";
	}
}
catch (e)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed","Send_email_otp > Overall catch.");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
return "";
}
