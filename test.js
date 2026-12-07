string standalone.Vital_hardstop_QDE(Map param_map,String triggered_from)
{
// param_map = {"loan_application_id":564888009350842096};
// triggered_from = "credit_journey";

info triggered_from;
info param_map;

loan_id = param_map.get("loan_application_id");
logger_map = Map();
return_data = Map();
return_data.put("code","error");
error_message = "Success";

/// stage - in_principle_eligiblity
if(triggered_from == "in_principle_eligiblity")
{
	acc = zoho.crm.getRecordById("Accounts",param_map.get("loan_application_id"));
	info acc.get("Pincode_Value");
	info acc.get("Branch_Name") != "";
	//     info acc ;
	//checking for the sourcing Pincode
	try 
	{
		// branchSize = if(acc.get("Branch") != null, acc.get("Branch").size(), "null");
		// pincode1Size = if(acc.get("Pincode1") != null, acc.get("Pincode1").size(), "null");
		// pincode2Size = if(acc.get("Pincode2") != null, acc.get("Pincode2").size(), "null");
		// pincodeSize = if(acc.get("Pincode") != null, acc.get("Pincode").size(), "null");
		// info "Branch_Name: " + acc.get("Branch_Name") + 
		//      ", Source_Branch: " + acc.get("Source_Branch") + 
		//      ", Branch size: " + branchSize + 
		//      ", Pincode_Value: " + acc.get("Pincode_Value") + 
		//      ", Pincode1 size: " + pincode1Size + 
		//      ", Pincode2 size: " + pincode2Size + 
		//      ", Pincode size: " + pincodeSize;
		// 		jagathees	PL Score card validation and rejection handle start
		if(acc.get(0).get("Loan_Product_Type") == "Personal Loan")
		{
			loan_no = acc.get("Loan_Application_No");
			query = "select Name,Response,Loan_Application_ID from Logger where (Name='PL Scorecard API' and Application_Number = '" + loan_no + "') and (API_Call_Status='Success') order by Created_Time desc limit 0,1";
			queryMap = Map();
			queryMap.put("select_query",query);
			resp = invokeurl
			[
				url :"https://www.zohoapis.in/crm/v8/coql"
				type :POST
				parameters:queryMap.toString()
				connection:"zohocrmall"
			];
			info resp;
			if(resp != "")
			{
				for each  scoreLog in resp.get("data")
				{
					// 					info scoreLog;
					responce = scoreLog.get("Response").toMap();
					info responce;
					if(responce.get("finalRejectStatus") == "Y")
					{
						query = "select Reject_Codes,Rejected_Stage,Rejected_Date_Time,Relook_Status from Rejects where (Name = '" + responce.get("leadID") + "' and Reject_Codes='REJPLSCORECARD' ) order by Created_Time desc limit 0,100";
						queryMap = Map();
						queryMap.put("select_query",query);
						reject_records = invokeurl
						[
							url :"https://www.zohoapis.in/crm/v8/coql"
							type :POST
							parameters:queryMap.toString()
							connection:"zohocrmall"
						];
						info reject_records;
						if(reject_records == "")
						{
							pl_scorecard_params = Map();
							pl_scorecard_params.put("account_module_id",acc.get(0).get("id"));
							pl_scorecard_params.put("action","REJECTION_CALL");
							pl_scorecard_params.put("applicant_type","applicant");
							pl_scorecard_response = standalone.pl_scorecard(pl_scorecard_params.toString());
							error_message = "System Reject on Scorecard norms not met. Case cannot be proceeded further";
							return_data.put("message",error_message);
							logger_map.put("response",return_data);
							standalone.vital_api_logger(logger_map);
							return error_message;
						}
						else
						{
							if(reject_records.contains("Pending"))
							{
								error_message = "System Reject on Scorecard norms not met. Case cannot be proceeded further";
								return_data.put("message",error_message);
								logger_map.put("response",return_data);
								standalone.vital_api_logger(logger_map);
								return error_message;
							}
						}
						info reject_records;
					}
				}
			}
		}
		// 		jagathees	PL Score card validation and rejection handle end 
		if(acc.get("Branch_Name") == "" || acc.get("Source_Branch") == "" || acc.get("Branch_Name") == null || acc.get("Source_Branch") == null || acc.get("Branch").size() == 0 || acc.get("Pincode_Value") == "" || acc.get("Pincode_Value") == null || acc.get("Pincode1").size() == 0 || acc.get("Pincode1") == "" || acc.get("Pincode2").size() == 0 || acc.get("Pincode2") == "" || acc.get("Pincode").size() == 0 || acc.get("Pincode") == "")
		{
			info "Without Sourcing pincode and sourcing branch, case should not be allowed to proceed";
			// 		return_map.put("pincode_validation",true);
			error_message = "Without Sourcing pincode and sourcing branch, case should not be allowed to proceed";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","In principle eligiblity");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
		}
	}
	catch (e)
	{
		info "failed to check for the sourcing pincode " + e;
	}
	//application stage check 
	if(acc.get("Application_Stage") == "Rejected" || acc.get("Application_Status1") == "Rejected/Dropped" || acc.get("Application_Status") == "Rejected")
	{
		// 		info "Case should not be allowed to proceed if Application status/stage is rejected";
		// 		return_map.put("stage_validation",true);
		error_message = "Case should not be allowed to proceed if Application status/stage is rejected";
		return_data.put("app_no",acc.get("In principle eligiblity"));
		return_data.put("app_stage","Credit Journey");
		return_data.put("module","Loan Application");
		return_data.put("message",error_message);
		logger_map.put("response",return_data);
		standalone.vital_api_logger(logger_map);
		return error_message;
	}
}
/// stage - credit_journey
else if(triggered_from == "credit_journey")
{
	// Aadhar linked and matched
	acc = zoho.crm.getRecordById("Accounts",param_map.get("loan_application_id"));
	contacts = zoho.crm.getRelatedRecords("Contacts","Accounts",param_map.get("loan_application_id"));

	// Constitution - Type
	for each  contact in contacts
	{
		exclude_states = {"ASSAM","MEGHALAYA","JAMMU AND KASHMIR","DELHI"};
		type_of_applicant = contact.get("Applicants_Type");
		is_Aadhar_linked = contact.get("Is_Aadhar_Linked");
        states = acc.get("State").toUpperCase();
		info acc.get("State");
		Sivaranjani commented below
		if(!exclude_states.contains(acc.get("State").toUpperCase()) && contact.get("Is_Aadhar_Linked") == "No")
		{
			// return_map.put("aadhar_link_validation",true);
			error_message = "Case Cannot proceed further , Aadhar is not linked .";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","Credit Journey");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
			break;
		}

		if(contact.get("Aadhar_Matched") == "No")
		{
			error_message = "Aadhar mis-matched, Case can not be allowed to proceed further .";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","Credit Journey");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
			break;
			}

			ApplicantEmploymentType = contact.get("Constitution_Type1");
			type_of_applicant = contact.get("Applicants_Type");
			aadhar_4_digit = ifnull(contact.get("Aadhar_Last_4_Digits"),contact.get("Mailing_State"));
			// If NOT Non Sole Proprietor
			if(ApplicantEmploymentType == "Sole Proprietor")
			{
				if(isNull(aadhar_4_digit))
				{
					info type_of_applicant;
					error_message = type_of_applicant + "Case doesnt have Aadhar Last Four digits , Case cannot be allowed to proceed further";
					return_data.put("app_no",acc.get("Loan_Application_No"));
					return_data.put("app_stage","Credit Journey");
					return_data.put("module","Applicant");
					return_data.put("code","error");
					return_data.put("message",error_message);
					logger_map.put("response",return_data);
					standalone.vital_api_logger(logger_map);
					return error_message;
					break;
					}
					}
			else
			{
				error_message = "Success";
				info "it is a non sole proprietor ";
			}

			ApplicantEmploymentType = contact.get("Constitution_Type1");
			type_of_applicant = contact.get("Applicants_Type");
			Applicants_aadhar_number = "";
			if (ApplicantEmploymentType == "Sole Proprietor")
			{
				for each con in contacts
				{
					typeofApplicant = con.get("Applicants_Type");
					info typeofApplicant;
					if (typeofApplicant == "Applicant")
					{
						Applicants_aadhar_number = con.get("Aadhar_Last_4_Digits");
						}
						else if (typeofApplicant == "Co-applicant")
						{
							Applicants_aadhar_number = con.get("Last_4_digit_aadhar");
							}
							if (Applicants_aadhar_number == "" || Applicants_aadhar_number == null)
							{
								error_message = typeofApplicant + " - Case doesn't have Aadhar Last 4 digits, cannot proceed further";
								return_data.put("app_no", acc.get("Loan_Application_No"));
								return_data.put("app_stage", "Credit Journey");
								return_data.put("module", "Applicant");
								return_data.put("code", "error");
								return_data.put("message", error_message);
								logger_map.put("response", return_data);
								standalone.vital_api_logger(logger_map);
								return error_message;
								}
								}
			}
			else
			{
				error_message = "Success";
				info "it is a non sole proprietor ";
			}
	}

	// Min age - Max age
	try 
	{
		for each  contact in contacts
		{
			age_master_req = Map();
			type_of_applicant = ifnull(contact.get("Applicants_Type"),"");
			// DOB based on applicant type
			if(type_of_applicant == "Applicant")
			{
				date_of_birth = ifnull(contact.get("Date_of_Birth"),"");
			}
			else
			{
				date_of_birth = ifnull(contact.get("Co_App_Date_of_Birth"),"");
			}
			// Skip if DOB empty
			// 			if(isNull(date_of_birth) || date_of_birth == "")
			// 			{
			// 				error_message = type_of_applicant + " DOB is missing. Case cannot proceed further.";
			// 				return_data = Map();
			// 				return_data.put("app_no",acc.get("Loan_Application_No"));
			// 				return_data.put("app_stage","Credit Journey");
			// 				return_data.put("module","Loan Application");
			// 				return_data.put("message",error_message);
			// 				logger_map.put("response",return_data);
			// 				standalone.vital_api_logger(logger_map);
			// 				return error_message;
			// 			}
			// Prepare request
			//swathi added condition for applicant. co-app has no hardstop
			if(type_of_applicant == "Applicant")
			{
				age_master_req.put("applicant_type",type_of_applicant);
				age_master_req.put("loan_type",ifnull(contact.get("Loan_Type"),""));
				age_master_req.put("product_program",ifnull(acc.get("Product_Program"),""));
				age_master_req.put("employment_type",ifnull(contact.get("Applicant_Employment_Type"),""));
				age_master_req.put("dob",date_of_birth.toString("dd/MM/yyyy"));
				info age_master_req;
				// Call function
				age_response = standalone.age_master_dev(age_master_req,"get_min_max_age");
				info age_response;
				age_map = age_response.toMap();
				min_age = ifnull(age_map.get("min_age"),0).toLong();
				max_age = ifnull(age_map.get("max_age"),0).toLong();
				actual_age = ifnull(age_map.get("age"),0).toLong();
				info actual_age >= min_age && actual_age <= max_age;
				// Validation
				if(actual_age < min_age)
				{
					error_message = type_of_applicant + " age is below minimum allowed age of " + min_age + " years. Current age is " + actual_age + ". Case cannot proceed further.";
					return_data = Map();
					return_data.put("app_no",acc.get("Loan_Application_No"));
					return_data.put("app_stage","Credit Journey");
					return_data.put("module","Loan Application");
					return_data.put("message",error_message);
					logger_map.put("response",return_data);
					standalone.vital_api_logger(logger_map);
					return error_message;
					break;
				}
				else if(actual_age > max_age)
				{
					error_message = type_of_applicant + " age exceeds maximum allowed age of " + max_age + " years. Current age is " + actual_age + ". Case cannot proceed further.";
					return_data = Map();
					return_data.put("app_no",acc.get("Loan_Application_No"));
					return_data.put("app_stage","Credit Journey");
					return_data.put("module","Loan Application");
					return_data.put("message",error_message);
					logger_map.put("response",return_data);
					standalone.vital_api_logger(logger_map);
					return error_message;
					break;
				}
			}
		}
	}
	catch (e)
	{
		info "VITAL POINT VALIDATION - AGE LIMIT ERROR : " + e;
	}
	///checking for the sourcing pincode 
	try 
	{
		if(acc.get("Branch_Name") == "" || acc.get("Source_Branch") == "" || acc.get("Branch_Name") == null || acc.get("Source_Branch") == null || acc.get("Branch").size() == 0 || acc.get("Pincode_Value") == "" || acc.get("Pincode_Value") == null || acc.get("Pincode1").size() == 0 || acc.get("Pincode2").size() == 0 || acc.get("Pincode").size() == 0)
		{
			info "Without Sourcing pincode and sourcing branch, case should not be allowed to proceed";
			// 		return_map.put("pincode_validation",true);
			error_message = "Without Sourcing pincode and sourcing branch, case should not be allowed to proceed";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","In principle eligiblity");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
		}
	}
	catch (e)
	{
		info "error while checking for the sourcing pincode in the credit journey" + e;
	}
	// Case is in Rejected Stage
	if(acc.get("Application_Stage") == "Rejected" || acc.get("Application_Status1") == "Rejected/Dropped" || acc.get("Application_Status") == "Rejected")
	{
		info "Case should not be allowed to proceed if Application status/stage is rejected";
		error_message = "Case should not be allowed to proceed if Application    status/stage is rejected";
		return_data.put("app_no",acc.get("Loan_Application_No"));
		return_data.put("app_stage","Credit Journey");
		return_data.put("module","Loan Application");
		return_data.put("message",error_message);
		logger_map.put("response",return_data);
		standalone.vital_api_logger(logger_map);
		return error_message;
	}
	try 
	{
		pan_number = acc.get("Entity_PAN");
		dedupe_check_response = standalone.CSEL_VITAL_INTERNAL_DEDUPE_CHECK(pan_number,loan_id);
		// 		if(dedupe_check_response.get("error") == true)
		// 		{
		// 			error_message = "Case is already punched in D2C, Cannot proceed further.";
		// 			return_data.put("app_no",acc.get("Loan_Application_No"));
		// 			return_data.put("app_stage","Credit Journey");
		// 			return_data.put("module","Loan Application");
		// 			return_data.put("message",error_message);
		// 			logger_map.put("response",return_data);
		// 			standalone.vital_api_logger(logger_map);
		// 			return error_message;
		// 		}
	}
	catch (e)
	{
		info "VITAL POINT VALIDATION - DISBUSREMENT CUT OFF" + e;
	}
	// D2C CHECK.
	try 
	{
		pan_number = acc.get("Entity_PAN");
		param_map = Map();
		param_map.put("action","search_pan_in_product_program_master");
		param_map.put("pan_number",pan_number);
		param_map.put("product_program",null);
		additional_params = param_map;
		d2c_response = standalone.CSEL_VITAL_D2C(pan_number,additional_params);
		// 		if(d2c_response.size() > 0)
		// 		{
		// 			error_message = "Case is already punched in D2C, Case can not be allowed to proceed further.";
		// 			return_data.put("app_no",acc.get("Loan_Application_No"));
		// 			return_data.put("app_stage","Credit Journey");
		// 			return_data.put("module","Loan Application");
		// 			return_data.put("message",error_message);
		// 			logger_map.put("response",return_data);
		// 			standalone.vital_api_logger(logger_map);
		// 			return error_message;
		// 		}
	}
	catch (e)
	{
		info "D2C POINT VALIDATION - CASE IN  - IN-PROGRESS" + e;
	}
	// fcurisk
	try 
	{
		acc = zoho.crm.getRecordById("Accounts",loan_id);
		pan_no = acc.get("Entity_PAN");
		applicant_number = acc.get("Loan_Application_No");
		query = "select Reject_Code,Relook_Status,PAN from Rejects where (PAN = '" + pan_no.toString().replaceAll("[/'\"]","") + "') order by Created_Time desc limit 0,200";
		queryMap = Map();
		queryMap.put("select_query",query);
		resp = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v2/coql"
			type :POST
			parameters:queryMap.toString()
			connection:"zohocrmall"
		];
		info resp;
		// 
		if(resp != null && resp.containKey("data") && resp.get("data") != null && resp.get("data").size() > 0)
		{
			dataList = resp.get("data");
			for each  rec in dataList
			{
				db_pan = ifnull(rec.get("PAN"),"");
				reject_code = ifnull(rec.get("Reject_Code"),"");
				relook_status = ifnull(rec.get("Relook_Status"),"");
				// 				if(db_pan != "" && reject_code == "REJFCURISK" && relook_status == "Pending")
				// 				{
				// 					error_message = "Case is already punched in D2C, Cannot proceed further.";
				// 					return_data.put("app_no",loan_id);
				// 					return_data.put("app_stage","Credit Journey");
				// 					return_data.put("module","Loan Application");
				// 					return_data.put("message",error_message);
				// 					logger_map.put("response",return_data);
				// 					standalone.vital_api_logger(logger_map);
				// 					return error_message;
				// 				}
			}
			error_message = "Success";
		}
		else
		{
			// If query returns {}
			info "No data found from query";
			error_message = "Success";
		}
	}
	catch (e)
	{
		info "Failed to check FCURISK " + e;
	}
}
/// stage - QDE_save_and_Proceed
else if(triggered_from == "QDE_save_and_Proceed")
{
	acc = zoho.crm.getRecordById("Accounts",param_map.get("loan_application_id"));
	contacts = zoho.crm.getRelatedRecords("Contacts","Accounts",param_map.get("loan_application_id"));
	info acc;
	//aadhar 4 digit check for Applicant and co-applicant 
	//Checking for the /aadhar 4 digit for  Applicant 
	try 
	{
		applicant_aadhar_4_digit_no = acc.get("Aadhar_last_4_digits");
		is_business_non_sole = ifnull(acc.get("Loan_Product_Type"),"") == "Business Loan" && ifnull(acc.get("Type_of_Employement"),"") == "Non Sole Proprietor";
		if(!is_business_non_sole)
		{
			if(applicant_aadhar_4_digit_no == null || applicant_aadhar_4_digit_no == "")
			{
				error_message = "Case cannot proceed because applicant does not have Aadhaar last four digits.";
				return_data.put("app_no",acc.get("Loan_Application_No"));
				return_data.put("app_stage","QDE");
				return_data.put("module","Loan Application");
				return_data.put("message",error_message);
				logger_map.put("response",return_data);
				standalone.vital_api_logger(logger_map);
				return error_message;
			}
		}
	}
	catch (e)
	{
		info "error vaidating the Applicant addhar 4 digit number" + e;
	}
	//Checking for the /aadhar 4 digit for  co-Applicant 
	try 
	{
		Applicant_aadhara_number = "";
		for each  contact in contacts
		{
			typeofApplicant = contact.get("Applicants_Type");
			if(typeofApplicant == "Applicant")
			{
				Applicant_aadhara_number = contact.get("Aadhar_Last_4_Digits");
			}
			else if(typeofApplicant == "Co-applicant")
			{
				Applicant_aadhara_number = contact.get("Last_4_digit_aadhar");
			}
			if(Applicant_aadhara_number == "" || Applicant_aadhara_number == null)
			{
				error_message = "Case cannot proceed because " + typeofApplicant + " does not have Aadhaar last four digits.";
				return_data.put("app_no",acc.get("Loan_Application_No"));
				return_data.put("app_stage","QDE");
				return_data.put("module","Loan Application");
				return_data.put("message",error_message);
				logger_map.put("response",return_data);
				standalone.vital_api_logger(logger_map);
				return error_message;
			}
		}
	}
	catch (e)
	{
		info "error in the check for Aadhaar No for co-applicant" + e;
	}
	try 
	{
		if(acc.get("Application_Stage") == "Rejected" || acc.get("Application_Status1") == "Rejected/Dropped" || acc.get("Application_Status") == "Rejected")
		{
			info "Case should not be allowed to proceed if Application status/stage is rejected";
			error_message = "Case cannot proceed because application is in Rejected stage.";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","QDE");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
		}
	}
	catch (e)
	{
		info "Error in the Application Status Check" + e;
	}
	if(acc.get("Loan_Product_Type") != "Business Loan" && acc.get("Loan_Product_Type") != "Non Sole Proprietor")
	{
		info acc.get("CIBIL");
		if(acc.get("CIBIL") == null)
		{
			error_message = " Case is rejected , Case cannot be allowed to proceed further ";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","QDE");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
		}
		else if(!acc.get("CIBIL"))
		{
			error_message = "Case doesnt have Aadhar_last_4_digits , Case cannot be allowed to proceed further ";
			return_data.put("app_no",acc.get("Loan_Application_No"));
			return_data.put("app_stage","QDE");
			return_data.put("module","Loan Application");
			return_data.put("message",error_message);
			logger_map.put("response",return_data);
			standalone.vital_api_logger(logger_map);
			return error_message;
		}
	}
	// 	Sivaranjani added for Personal Loan Gating & Cibil Score -1
	try 
	{
		if(acc.get("Loan_Product_Type") == "Personal Loan" && acc.get("Type_of_Employement") == "Salaried")
		{
			info "Personal Loan";
			enquiry_rule_pl_gating = zoho.crm.getOrgVariable("enquiry_rule_pl_gating").toNumber();
			info enquiry_rule_pl_gating;
			leverage_rule_pl_gating = zoho.crm.getOrgVariable("leverage_rule_pl_gating").toNumber();
			info leverage_rule_pl_gating;
			cibil = zoho.crm.getRelatedRecords("CIBIL","Accounts",param_map.get("loan_application_id"));
			info cibil;
			cibil_id = cibil.get(0).get("id");
			info cibil_id;
			cibil_data = zoho.crm.getRecordById("CIBIL_Details",cibil_id);
			info cibil_data;
			cibil_score = cibil_data.get("CIBIL_Score_Recent");
			info cibil_score;
			info acc;
			info acc.get("Company_Category1");
			company_category1 = ifnull(acc.get("Company_Category1"),"");
			info company_category1;
			//Sivaranjani added for CIBIL
			loan_id = acc.get("id");
			info loan_id;
			if(loan_id)
			{
				resp = standalone.CSEL_Vital_Cibil_Verification(loan_id);
				info resp;
				if(resp != null && resp.size() > 0)
				{
					return resp;
				}
			}
			// 				Sivaranjani ended
		}
	}
	catch (e)
	{
		info e;
	}
	// 	Sivaranjani ended
}

return error_message;
}
