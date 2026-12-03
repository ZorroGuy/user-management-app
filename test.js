string button.Esign_Integration(String id,String userid,String loan_id,String mode)
{
//function start
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","Esign_Integration");
dmp.put("Name","Esign_Integration");
//Params - id(Post sanction record ID)
// id = "564272000129243860";
// loan_id = "564272000129159263";
// userid = "564272000072125245";
try 
{
	loan = zoho.crm.getRecordById("Accounts",loan_id);
	info loan;
	purpose = loan.get("Loan_Purpose");
	application_no = loan.get("Loan_Application_No");
	//info application_no;
	app_email = loan.get("Entity_Email");
	phone = loan.get("Phone");
	loan_type = loan.get("Loan_Product_Type");
	constitution = loan.get("Constitution_Type");
	post_sanction = zoho.crm.getRecordById("Post_Sanction",id);
	applicants = zoho.crm.getRelatedRecords("Contacts","Accounts",loan_id);
	recommendation = zoho.crm.getRelatedRecords("Overall_Eligibility","Accounts",loan_id);
	recommendation_id = recommendation.get(0).get("id");
	recommendation = zoho.crm.getRecordById("Overall_Eligibility",recommendation_id);
	IsHybrid = loan.get("Pick_List_34") == "Yes";
	//insurance_config_mod = zoho.crm.searchRecords("Configuration_Module","(Name:equals:Insurance Template)");
	curr_date = zoho.currentdate;
	dateMap = {"Jan":"01","Feb":"02","Mar":"03","Apr":"04","May":"05","Jun":"06","Jul":"07","Aug":"08","Sep":"09","Oct":"10","Nov":"11","Dec":"12"};
	curr_list = curr_date.toList("-");
	curr_date = curr_list.get(0) + "-" + dateMap.get(curr_list.get(1)) + "-" + curr_list.get(2);
	//info curr_date;
	company_list = {"Private Ltd","Public Ltd","Limited Liability Partnership","OPC - One Person Company","HUF","Trust","Society"};
	signers = List();
	signers_details = Map();
	template_list = List();
	finalDetails = Map();
	finalDetails.put("display_on_page","custom");
	finalDetails.put("expire_in_days","1");
	finalDetails.put("file_name",application_no + ".pdf");
	//Json structure creation start
	query = "select Values_List from Configuration_Module where (Name='API_118' and API_Name='Esign API Structure') order by Created_Time desc limit 0,1";
	queryMap = Map();
	queryMap.put("select_query",query);
	//info queryMap;
	esign_template = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v8/coql"
		type :POST
		parameters:queryMap.toString()
		connection:"zohocrmall"
	];
	esign_template = esign_template.get("data").get(0).get("Values_List").toMap();
	// Start -Esign checkbox value 
	//Commercial = loan.get("Consent_Checkbox1");
	//Season = loan.get("Consent_Checkbox2");
	//adding for dynmic loan type
	esign_template.put("Loan_type",loan.get("Loan_Product_Type").toUpperCase());
	esign_template.put("loan_type",loan.get("Loan_Product_Type"));
	esign_template.put("checkbox1Checked",loan.get("Consent_Checkbox1"));
	esign_template.put("checkbox2Checked",loan.get("Consent_Checkbox2"));
	//End- Esign checkbox value 
	//Soleprop template
	if(loan.get("Loan_Product_Type").equalsIgnoreCase("Business Loan") && loan.get("Constitution_Type").equalsIgnoreCase("Sole Proprietor"))
	{
		if(loan.get("Facility_Type").equalsIgnoreCase("Term Loan"))
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign BL_TL_SoleProp","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_120' and API_Name='Esign API Structure Sign Coordinates BL Sole') order by Created_Time desc limit 0,1";
		}
		else if(IsHybrid)
		{
			// 			esign_template.put("templateId","B-L-TRADITIONAL-20260530-7956");
			// 			esign_coord_query = "select id from Configuration_Module where (Name='API_BL_HYBRID_OD_Non_Sole_Prop' and API_Name='Esign API Structure Sign Coordinates BL NonSole Hybrid') order by Created_Time desc limit 0,1";
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign BL_OD_Hybrid_SoleProp","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_BL_HYBRID_OD_Sole_Prop' and API_Name='Esign API Structure Sign Coordinates BL Sole Hybrid') order by Created_Time desc limit 0,1";
		}
		else
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign BL_OD_SoleProp","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_BLOD_Sole_Prop' and API_Name='Esign API Structure Sign Coordinates BL Sole') order by Created_Time desc limit 0,1";
		}
	}
	//Nonsole template
	else if(loan.get("Loan_Product_Type").equalsIgnoreCase("Business Loan") && !loan.get("Constitution_Type").equalsIgnoreCase("Sole Proprietor"))
	{
		info "into 1";
		if(loan.get("Facility_Type").equalsIgnoreCase("Term Loan"))
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign BL_TL_NonSoleProp","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_121' and API_Name='Esign API Structure Sign Coordinates BL NonSole') order by Created_Time desc limit 0,1";
		}
		else if(IsHybrid)
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign BL_OD_Hybrid_NonSoleProp","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_BL_HYBRID_OD_Non_Sole_Prop' and API_Name='Esign API Structure Sign Coordinates BL NonSole Hybrid') order by Created_Time desc limit 0,1";
		}
		else
		{
			info "into 2";
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign BL_OD_NonSoleProp","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_BLOD_Non_Sole_Prop' and API_Name='Esign API Structure Sign Coordinates BL NonSole') order by Created_Time desc limit 0,1";
		}
	}
	// personal & professional loan template
	else if(loan.get("Loan_Product_Type").equalsIgnoreCase("Personal Loan") || loan.get("Loan_Product_Type").equalsIgnoreCase("Professional Loan"))
	{
		if(loan.get("Facility_Type").equalsIgnoreCase("Term Loan"))
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign PL_PR_TL","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_119' and API_Name='Esign API Structure Sign Coordinates PL') order by Created_Time desc limit 0,1";
		}
		else if(IsHybrid)
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign PL_PR_OD_Hybrid","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_PL_PR_HYBRID_OD' and API_Name='Esign API Structure Sign Coordinates PL PR Hybrid') order by Created_Time desc limit 0,1";
		}
		else
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign PL_PR_OD_FLEXI","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_PL_PR_OD' and API_Name='Esign API Structure Sign Coordinates PL PR') order by Created_Time desc limit 0,1";
		}
	}
	// esign coordinates integration start 
	//CTLZ-77400 -X Post Sanction Start
	else if(loan.get("Loan_Product_Type").equalsIgnoreCase("Cross Sell Loan"))
	{
		if(loan.get("Facility_Type").equalsIgnoreCase("Term Loan"))
		{
			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign PL_PR_TL","Template"));
			esign_coord_query = "select id from Configuration_Module where (Name='API_123' and API_Name='Esign API Structure Sign Coordinates CS') order by Created_Time desc limit 0,1";
		}
		// 		else if(IsHybrid)
		// 		{
		// 			esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign PL_PR_OD_Hybrid","Template"));
		// 			esign_coord_query = "select id from Configuration_Module where (Name='API_PL_PR_HYBRID_OD' and API_Name='Esign API Structure Sign Coordinates PL PR Hybrid') order by Created_Time desc limit 0,1";
		// 		}
		// 		else
		// 		{
		esign_template.put("templateId",standalone.fetch_bridge_details("Letter","Esign PL_PR_OD_FLEXI","Template"));
		esign_coord_query = "select id from Configuration_Module where (Name='API_PL_PR_OD' and API_Name='Esign API Structure Sign Coordinates PL PR') order by Created_Time desc limit 0,1";
		// 		}
	}
	//CTLZ-77400 -X Post Sanction Start
	info loan.get("Loan_Product_Type");
	queryMap = Map();
	queryMap.put("select_query",esign_coord_query);
	sign_coordinates_id = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v8/coql"
		type :POST
		parameters:queryMap.toString()
		connection:"zohocrmall"
	];
	sign_coordinates_id = zoho.crm.getRecordById("Configuration_Module",sign_coordinates_id.get("data").get(0).get("id"));
	sign_coordinates_data = invokeurl
	[
		url :"https://www.zohoapis.in/crm/v8/files?id=" + sign_coordinates_id.get("Sign_Coordinates").get(0).get("file_Id")
		type :GET
		connection:"zohocrmall"
	];
	sign_coordinates_data = sign_coordinates_data.getFileContent();
	//Repayment page extention
	tenure = ifnull(post_sanction.get("Loan_Tenure"),0).toNumber();
	start_page = sign_coordinates_id.get("Value").toNumber();
	pages = {0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20};
	repayment_pages = ceil(tenure / 24).toNumber();
	info tenure;
	info start_page;
	info repayment_pages;
	//PDRP-66497 - updated by muthu
	// 	if((tenure % 23) != 0)
	// 	{
	// 		repayment_pages = repayment_pages + 1;
	// 	}
	//PDRP-66497 - updated by muthu
	// esign coordinates integration end 
	sign_coordinates = Map();
	Co_Applicants_created_time_millis = List();
	Guarntors_created_time_millis = List();
	Co_Applicants = List();
	Guarantors = List();
	for each  app in applicants
	{
		first_name = app.get("First_Name1");
		last_name = app.get("Last_Name");
		middle_name = app.get("Middle_Name");
		name = "";
		if(first_name != null)
		{
			name = first_name + " ";
		}
		if(middle_name != null)
		{
			name = name + middle_name + " ";
		}
		if(last_name != null)
		{
			name = name + last_name;
		}
		full_name = ifnull(app.get("Full_Name"),"");
		if(name.length() > full_name.length())
		{
			signer_name = name;
		}
		else
		{
			signer_name = full_name;
		}
		if(app.get("Constitution_Type") != "Sole Proprietor" && app.get("Constitution_Type") != null)
		{
			signer_name = app.get("Name_of_the_Key_Person_Authorised_Individual");
		}
		details = Map();
		//Added by Sandhiya on 22-Apr-2025 - CTLZ-35885
		if(app.get("Applicants_Type").equalsIgnoreCase("Applicant"))
		{
			if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
			{
				details.put("identifier",phone);
			}
			else
			{
				details.put("identifier",app_email);
			}
			details.put("name",signer_name);
			details.put("signer_tag","Signer 1");
			details.put("sign_type","aadhaar");
			details.put("reason","");
			signers.add(details);
		}
		app_coordinates = sign_coordinates_data.get("0");
		//Start -Repayment page extention for Applicant 
		for each  cur_page in pages
		{
			info cur_page;
			app_coordinates.put((start_page + cur_page).toString(),sign_coordinates_id.get("Values_List").get("0"));
			if(cur_page + 1 == repayment_pages)
			{
				break;
			}
		}
		info app_coordinates;
		//CTLZ-40968 - Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) -- Updated muthuraj
		Coordinates_payload = Map();
		Coordinates_payload.put("action","Coordinates");
		Coordinates_payload.put("document_size",app_coordinates.size());
		Coordinates_payload.put("Coordinate_number",0);
		info Coordinates_payload;
		info app_coordinates;
		// 		if(post_sanction.get("Chola_MS_Sum_Assured_Credit") > 0 || post_sanction.get("Sum_Assured_Credit") > 0)
		// 		{
		GEMERATE_CO_ORDINATES_responce = standalone.CSEL_MERGE_CO_ORDINATES_E_SIGN(loan_id,Coordinates_payload);
		info GEMERATE_CO_ORDINATES_responce;
		app_coordinates.put(GEMERATE_CO_ORDINATES_responce.toMap());
		// 		}
		info app_coordinates;
		//CTLZ-40968 - Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) -- Updated muthuraj
		if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
		{
			sign_coordinates.put(phone,app_coordinates);
		}
		else
		{
			sign_coordinates.put(app_email,app_coordinates);
		}
		//sign_coordinates.put(app_email,app_coordinates);
		//end- Repayment page extention for Applicant
		name = full_name;
		if(app.get("Constitution_Type") == "Sole Proprietor")
		{
			// 			Sandhya CTLZ-30290 - Indv & Non Ind - Code Start 
			// 			name = app.get("Entity_Name");
			if(app.get("Applicant_Sub_Loan_Type") == "BL Non Individual")
			{
				name = app.get("Entity_Name");
			}
			// 			Sandhya CTLZ-30290 - Indv & Non Ind - Code End
		}
		if(app.get("Applicants_Type").equalsIgnoreCase("Applicant"))
		{
			esign_template.put("name_of_borrower",name);
			if(!isNull(app.get("Address")))
			{
				address = app.get("Address");
				if(!isNull(app.get("BA_State")) && !address.containsIgnoreCase(app.get("BA_State")))
				{
					address = address + ", " + app.get("BA_State");
				}
				if(!isNull(app.get("BA_Pincode")) && !address.containsIgnoreCase(app.get("BA_Pincode").get("name")))
				{
					address = address + "-" + app.get("BA_Pincode").get("name");
				}
			}
			else
			{
				address = app.get("Communication_Address");
			}
			esign_template.put("preferredLang",post_sanction.get("KFS_Preferred_Language"));
			//Added by Sandhiya for Language
			esign_template.put("address_of_borrower",ifnull(address,""));
			esign_template.put("address_of_borrower",ifnull(address,""));
			esign_template.put("borrower_occu_place",ifnull(app.get("Communication_City"),""));
			if(isNull(esign_template.get("borrower_occu_place")))
			{
				if(!isNull(loan.get("Pincode1")))
				{
					pin = zoho.crm.getRecordById("Branch_Master",loan.get("Pincode1").get("id"));
					esign_template.put("borrower_occu_place",ifnull(pin.get("District_Name"),""));
				}
			}
			borrower_status = "Individual";
			if(!isNull(app.get("Constitution_Type")))
			{
				if(app.get("Constitution_Type") == "Sole Proprietor")
				{
					borrower_status = "Sole Proprietor";
				}
				else if(app.get("Constitution_Type") == "Partnership")
				{
					borrower_status = "Partnership";
				}
				else if(company_list.contains(app.get("Constitution_Type")))
				{
					borrower_status = "Company";
				}
			}
			esign_template.put("borrower_status",borrower_status);
			if(ifnull(app.get("Father_Spouse"),"").equalsIgnoreCase("Father"))
			{
				father = app.get("Father_s_First_Name");
				if(!isNull(app.get("Father_s_Last_Name")))
				{
					father = father + " " + app.get("Father_s_Last_Name");
				}
				esign_template.put("fatherOrSpouse_name",father);
			}
			else
			{
				spouse = app.get("Spouse_First_Name");
				if(!isNull(app.get("Spouse_Last_Name")))
				{
					spouse = spouse + " " + app.get("Spouse_Last_Name");
				}
				esign_template.put("fatherOrSpouse_name",spouse);
			}
		}
		else if(app.get("Applicants_Type").equalsIgnoreCase("Guarantor"))
		{
			Guarantors.add(app);
			created_time = app.get("Created_Time");
			created_time_converted = toDateTime(created_time,"yyyy-MM-dd'T'HH:mm:ss+05:30");
			created_time_converted = created_time_converted + "";
			Guarntors_created_time_millis.add(created_time_converted.unixEpoch("Asia/Calcutta"));
		}
		else if(app.get("Applicants_Type").equalsIgnoreCase("Co-applicant"))
		{
			Co_Applicants.add(app);
			created_time = app.get("Created_Time");
			created_time_converted = toDateTime(created_time,"yyyy-MM-dd'T'HH:mm:ss+05:30");
			created_time_converted = created_time_converted + "";
			Co_Applicants_created_time_millis.add(created_time_converted.unixEpoch("Asia/Calcutta"));
		}
	}
	coapp_count = 1;
	co_app_signer_tag_count = 2;
	if(loan_type.equalsIgnoreCase("Business Loan") && !ifnull(constitution,"").equalsIgnoreCase("Sole Proprietor"))
	{
		for each  co_app_createdTime in Co_Applicants_created_time_millis
		{
			if(coapp_count > 5)
			{
				break;
			}
			for each  app in Co_Applicants
			{
				created_time = app.get("Created_Time");
				created_time_converted = toDateTime(created_time,"yyyy-MM-dd'T'HH:mm:ss+05:30");
				created_time_converted = created_time_converted + "";
				if(co_app_createdTime == created_time_converted.unixEpoch("Asia/Calcutta"))
				{
					first_name = app.get("First_Name1");
					last_name = app.get("Last_Name");
					middle_name = app.get("Middle_Name");
					name = "";
					if(first_name != null)
					{
						name = first_name + " ";
					}
					if(middle_name != null)
					{
						name = name + middle_name + " ";
					}
					if(last_name != null)
					{
						name = name + last_name;
					}
					full_name = ifnull(app.get("Full_Name"),"");
					if(name.length() > full_name.length())
					{
						signer_name = name;
					}
					else
					{
						signer_name = full_name;
					}
					if(app.get("Co_Applicant_Constitution_Type") != "Sole Proprietor" && app.get("Co_Applicant_Constitution_Type") != null)
					{
						signer_name = app.get("Name_of_the_KeyPerson_Authorised_Individual");
					}
					name = full_name;
					details = Map();
					details.put("name",signer_name);
					//Added by Sandhiya on 22-Apr-2025 - CTLZ-35885
					if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
					{
						details.put("identifier",app.get("Mobile_No"));
					}
					else
					{
						details.put("identifier",app.get("Personal_Email_ID"));
					}
					details.put("signer_tag","Signer " + co_app_signer_tag_count);
					details.put("reason","");
					coapp_coordinates = sign_coordinates_data.get("" + coapp_count);
					// Start - Repayment page extention for CoApplicant
					for each  cur_page in pages
					{
						coapp_coordinates.put((start_page + cur_page).toString(),sign_coordinates_id.get("Values_List").get("" + coapp_count));
						if(cur_page + 1 == repayment_pages)
						{
							break;
						}
					}
					//CTLZ-40968 - Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) -- Updated muthuraj
					Coordinates_payload = Map();
					Coordinates_payload.put("action","Coordinates");
					Coordinates_payload.put("document_size",coapp_coordinates.size());
					Coordinates_payload.put("Coordinate_number",coapp_count);
					info Coordinates_payload;
					// 					if(post_sanction.get("Chola_MS_Sum_Assured_Credit") > 0 || post_sanction.get("Sum_Assured_Credit") > 0)
					// 					{
					GEMERATE_CO_ORDINATES_responce = standalone.CSEL_MERGE_CO_ORDINATES_E_SIGN(loan_id,Coordinates_payload);
					coapp_coordinates.put(GEMERATE_CO_ORDINATES_responce.tomap());
					// 					}
					//CTLZ-40968 - Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) -- Updated muthuraj
					if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
					{
						sign_coordinates.put(app.get("Mobile_No"),coapp_coordinates);
					}
					else
					{
						sign_coordinates.put(app.get("Personal_Email_ID"),coapp_coordinates);
					}
					//sign_coordinates.put(app.get("Personal_Email_ID"),coapp_coordinates);
					// End - Repayment page extention for CoApplicant
					co_app_signer_tag_count = co_app_signer_tag_count + 1;
					coborrower_status = "Individual";
					if(!isNull(app.get("Co_Applicant_Constitution_Type")))
					{
						if(app.get("Co_Applicant_Constitution_Type") == "Sole Proprietor")
						{
							coborrower_status = "Sole Proprietor";
							if(app.get("Co_Applicant_Constitution_Type") == "BL Non Individual")
							{
								name = app.get("Co_Applicant_Entity_Name");
							}
						}
						else if(app.get("Co_Applicant_Constitution_Type") == "Partnership")
						{
							coborrower_status = "Partnership";
						}
						else if(company_list.contains(app.get("Co_Applicant_Constitution_Type")))
						{
							coborrower_status = "Company";
						}
					}
					esign_template.put("coborrower_status_" + coapp_count,coborrower_status);
					esign_template.put("coborrower_email_" + coapp_count,app.get("Personal_Email_ID"));
					esign_template.put("coborrower_mobile_" + coapp_count,app.get("Mobile_No").subString(3));
					esign_template.put("coborrower_occu_place_" + coapp_count,ifnull(app.get("Communication_City"),""));
					if(isNull(esign_template.get("coborrower_occu_place_" + coapp_count)))
					{
						if(!isNull(loan.get("Pincode1")))
						{
							pin = zoho.crm.getRecordById("Branch_Master",loan.get("Pincode1").get("id"));
							esign_template.put("coborrower_occu_place_" + coapp_count,ifnull(pin.get("District_Name"),""));
						}
					}
					if(!isNull(app.get("Address")))
					{
						address = app.get("Address");
						if(!isNull(app.get("BA_State")) && !address.containsIgnoreCase(app.get("BA_State")))
						{
							address = address + ", " + app.get("BA_State");
						}
						if(!isNull(app.get("BA_Pincode")) && !address.containsIgnoreCase(app.get("BA_Pincode").get("name")))
						{
							address = address + "-" + app.get("BA_Pincode").get("name");
						}
					}
					else
					{
						address = app.get("Communication_Address");
					}
					esign_template.put("address_of_coborrower" + coapp_count,ifnull(address,""));
					esign_template.put("name_of_coborrower" + coapp_count,name);
					signers.add(details);
					coapp_count = coapp_count + 1;
				}
			}
		}
	}
	else
	{
		for each  co_app_createdTime in Co_Applicants_created_time_millis
		{
			if(coapp_count > 2)
			{
				break;
			}
			for each  app in Co_Applicants
			{
				created_time = app.get("Created_Time");
				created_time_converted = toDateTime(created_time,"yyyy-MM-dd'T'HH:mm:ss+05:30");
				created_time_converted = created_time_converted + "";
				if(co_app_createdTime == created_time_converted.unixEpoch("Asia/Calcutta"))
				{
					first_name = app.get("First_Name1");
					last_name = app.get("Last_Name");
					middle_name = app.get("Middle_Name");
					name = "";
					if(first_name != null)
					{
						name = first_name + " ";
					}
					if(middle_name != null)
					{
						name = name + middle_name + " ";
					}
					if(last_name != null)
					{
						name = name + last_name;
					}
					full_name = ifnull(app.get("Full_Name"),"");
					if(name.length() > full_name.length())
					{
						signer_name = name;
					}
					else
					{
						signer_name = full_name;
					}
					if(app.get("Co_Applicant_Constitution_Type") != "Sole Proprietor" && app.get("Co_Applicant_Constitution_Type") != null)
					{
						signer_name = app.get("Name_of_the_KeyPerson_Authorised_Individual");
					}
					name = full_name;
					details = Map();
					//Added by Sandhiya on 22-Apr-2025 - CTLZ-35885
					if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
					{
						details.put("identifier",app.get("Mobile_No"));
					}
					else
					{
						details.put("identifier",app.get("Personal_Email_ID"));
					}
					details.put("name",signer_name);
					details.put("signer_tag","Signer " + co_app_signer_tag_count);
					details.put("reason","");
					coapp_coordinates = sign_coordinates_data.get("" + coapp_count);
					// Start - Repayment page extention for CoApplicant
					for each  cur_page in pages
					{
						coapp_coordinates.put((start_page + cur_page).toString(),sign_coordinates_id.get("Values_List").get("" + coapp_count));
						if(cur_page + 1 == repayment_pages)
						{
							break;
						}
					}
					//CTLZ-40968 - Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) -- Updated muthuraj
					Coordinates_payload = Map();
					Coordinates_payload.put("action","Coordinates");
					Coordinates_payload.put("document_size",coapp_coordinates.size());
					Coordinates_payload.put("Coordinate_number",coapp_count);
					info Coordinates_payload;
					// 					if(post_sanction.get("Chola_MS_Sum_Assured_Credit") > 0 || post_sanction.get("Sum_Assured_Credit") > 0)
					// 					{
					GEMERATE_CO_ORDINATES_responce = standalone.CSEL_MERGE_CO_ORDINATES_E_SIGN(loan_id,Coordinates_payload);
					coapp_coordinates.put(GEMERATE_CO_ORDINATES_responce.tomap());
					// 					}
					//CTLZ-40968 - Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) -- Updated muthuraj
					if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
					{
						sign_coordinates.put(app.get("Mobile_No"),coapp_coordinates);
					}
					else
					{
						sign_coordinates.put(app.get("Personal_Email_ID"),coapp_coordinates);
					}
					//sign_coordinates.put(app.get("Personal_Email_ID"),coapp_coordinates);
					// end - Repayment page extention for CoApplicant
					co_app_signer_tag_count = co_app_signer_tag_count + 1;
					coborrower_status = "Individual";
					if(!isNull(app.get("Co_Applicant_Constitution_Type")))
					{
						if(app.get("Co_Applicant_Constitution_Type") == "Sole Proprietor")
						{
							coborrower_status = "Sole Proprietor";
							if(app.get("Co_Applicant_Constitution_Type") == "BL Non Individual")
							{
								name = app.get("Co_Applicant_Entity_Name");
							}
						}
						else if(app.get("Co_Applicant_Constitution_Type") == "Partnership")
						{
							coborrower_status = "Partnership";
						}
						else if(company_list.contains(app.get("Co_Applicant_Constitution_Type")))
						{
							coborrower_status = "Company";
						}
					}
					esign_template.put("coborrower_status_" + coapp_count,coborrower_status);
					esign_template.put("coborrower_email_" + coapp_count,app.get("Personal_Email_ID"));
					esign_template.put("coborrower_mobile_" + coapp_count,app.get("Mobile_No").subString(3));
					esign_template.put("coborrower_occu_place_" + coapp_count,ifnull(app.get("Communication_City"),""));
					if(isNull(esign_template.get("coborrower_occu_place_" + coapp_count)))
					{
						if(!isNull(loan.get("Pincode1")))
						{
							pin = zoho.crm.getRecordById("Branch_Master",loan.get("Pincode1").get("id"));
							esign_template.put("coborrower_occu_place_" + coapp_count,ifnull(pin.get("District_Name"),""));
						}
					}
					if(!isNull(app.get("Address")))
					{
						address = app.get("Address");
						if(!isNull(app.get("BA_State")) && !address.containsIgnoreCase(app.get("BA_State")))
						{
							address = address + ", " + app.get("BA_State");
						}
						if(!isNull(app.get("BA_Pincode")) && !address.containsIgnoreCase(app.get("BA_Pincode").get("name")))
						{
							address = address + "-" + app.get("BA_Pincode").get("name");
						}
					}
					else
					{
						address = app.get("Communication_Address");
					}
					esign_template.put("address_of_coborrower" + coapp_count,ifnull(address,""));
					esign_template.put("name_of_coborrower" + coapp_count,name);
					signers.add(details);
					coapp_count = coapp_count + 1;
				}
			}
		}
	}
	Guarantor_count = 1;
	//Added by Alan on 01-Sep-2025
	if(app.get("Constitution_Type") != "Sole Proprietor" && app.get("Constitution_Type") != null)
	{
		Guar_Signer_Tag = "8";
	}
	else
	{
		Guar_Signer_Tag = "4";
	}
	for each  Guarntor_created_time in Guarntors_created_time_millis
	{
		if(Guarantor_count > 1)
		{
			break;
		}
		for each  app in Guarantors
		{
			created_time = app.get("Created_Time");
			created_time_converted = toDateTime(created_time,"yyyy-MM-dd'T'HH:mm:ss+05:30");
			created_time_converted = created_time_converted + "";
			if(Guarntor_created_time == created_time_converted.unixEpoch("Asia/Calcutta"))
			{
				first_name = app.get("First_Name1");
				last_name = app.get("Last_Name");
				middle_name = app.get("Middle_Name");
				name = "";
				if(first_name != null)
				{
					name = first_name + " ";
				}
				if(middle_name != null)
				{
					name = name + middle_name + " ";
				}
				if(last_name != null)
				{
					name = name + last_name;
				}
				full_name = ifnull(app.get("Full_Name"),"");
				if(name.length() > full_name.length())
				{
					signer_name = name;
				}
				else
				{
					signer_name = full_name;
				}
				if(app.get("Co_Applicant_Constitution_Type") != "Sole Proprietor" && app.get("Co_Applicant_Constitution_Type") != null)
				{
					signer_name = app.get("Name_of_the_KeyPerson_Authorised_Individual");
				}
				name = full_name;
				if(app.get("Guarantor_Constitution_Type") == "Sole Proprietor")
				{
					name = app.get("Guarantor_Entity_Name");
				}
				details = Map();
				details.put("name",signer_name);
				//Added by Sandhiya on 22-Apr-2025 - CTLZ-35885
				if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
				{
					details.put("identifier",app.get("Mobile_No"));
				}
				else
				{
					details.put("identifier",app.get("Personal_Email_ID"));
				}
				details.put("reason","");
				// 				if(loan_type.equalsIgnoreCase("Business Loan") && !ifnull(constitution,"").equalsIgnoreCase("Sole Proprietor"))
				// 				{
				// 					details.put("signer_tag","Signer 7");
				// 					guar_coordinates = sign_coordinates_data.get("6");
				// 					rs_coordinates = sign_coordinates_id.get("Values_List").get("6");
				// 				}
				// 				else
				// 				{
				// 					details.put("signer_tag","Signer 4");
				// 					guar_coordinates = sign_coordinates_data.get("3");
				// 					rs_coordinates = sign_coordinates_id.get("Values_List").get("3");
				// 				}
				details.put("signer_tag","Signer " + Guar_Signer_Tag);
				//Changes by Alan 01-Sep-2025 Start
				if(Guar_Signer_Tag == "4")
				{
					guar_coordinates = sign_coordinates_data.get("3");
				}
				else
				{
					guar_coordinates = sign_coordinates_data.get("7");
				}
				//Changes by Alan 01-Sep-2025 End
				// Start - Repayment page extention for Guarantor
				for each  cur_page in pages
				{
					//Changes by Alan 01-Sep-2025 start
					if(Guar_Signer_Tag == "4")
					{
						guar_coordinates.put((start_page + cur_page).toString(),sign_coordinates_id.get("Values_List").get("3"));
					}
					else
					{
						guar_coordinates.put((start_page + cur_page).toString(),sign_coordinates_id.get("Values_List").get("7"));
					}
					//Changes by Alan 01-Sep-2025 End
					if(cur_page + 1 == repayment_pages)
					{
						break;
					}
				}
				//manupulating the co-ordinates with the newly added co-orinates --- Start
				// 		co_ordinates_val =  insurance_config_mod.get(0).get("Values_List");
				// 		info co_ordinates_val.size();
				// 		for each co_iterate in co_ordinates_val.keys()
				//         {
				// 			if ( co_iterate == coapp_count ) 
				//             {
				// 				appending_list_size_key = guar_coordinates.size() + 1;
				// 				appending_list_size_value=  co_ordinates_val.get(co_iterate).get("2");
				// 				guar_coordinates.put(appending_list_size_key,appending_list_size_value);
				//             }
				//         }
				// 		info app_coordinates;
				// 		//manupulating the co-ordinates with the newly added co-orinates --- End 
				if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
				{
					sign_coordinates.put(app.get("Mobile_No"),guar_coordinates);
				}
				else
				{
					sign_coordinates.put(app.get("Personal_Email_ID"),guar_coordinates);
				}
				//sign_coordinates.put(app.get("Personal_Email_ID"),guar_coordinates);
				// End - Repayment page extention for Guarantor
				guarantor_status = "Individual";
				if(!isNull(app.get("Guarantor_Constitution_Type")))
				{
					if(app.get("Guarantor_Constitution_Type") == "Sole Proprietor")
					{
						guarantor_status = "Sole Proprietor";
						if(app.get("Guarantor_Constitution_Type") == "BL Non Individual")
						{
							name = app.get("Guarantor_Entity_Name");
						}
					}
					else if(app.get("Guarantor_Constitution_Type") == "Partnership")
					{
						guarantor_status = "Partnership";
					}
					else if(company_list.contains(app.get("Guarantor_Constitution_Type")))
					{
						guarantor_status = "Company";
					}
				}
				esign_template.put("guarantor_status",guarantor_status);
				esign_template.put("guarantor_email",app.get("Personal_Email_ID"));
				esign_template.put("guarantor_mobile",app.get("Mobile_No").subString(3));
				esign_template.put("guarantor_occu_place",ifnull(app.get("Communication_City"),""));
				if(isNull(esign_template.get("guarantor_occu_place")))
				{
					if(!isNull(loan.get("Pincode1")))
					{
						pin = zoho.crm.getRecordById("Branch_Master",loan.get("Pincode1").get("id"));
						esign_template.put("guarantor_occu_place",ifnull(pin.get("District_Name"),""));
					}
				}
				if(!isNull(app.get("Address")))
				{
					address = app.get("Address");
					if(!isNull(app.get("BA_State")) && !address.containsIgnoreCase(app.get("BA_State")))
					{
						address = address + ", " + app.get("BA_State");
					}
					if(!isNull(app.get("BA_Pincode")) && !address.containsIgnoreCase(app.get("BA_Pincode").get("name")))
					{
						address = address + "-" + app.get("BA_Pincode").get("name");
					}
				}
				else
				{
					address = app.get("Communication_Address");
				}
				esign_template.put("address_of_guarantor",ifnull(address,""));
				esign_template.put("name_of_guarantor",name);
				signers.add(details);
				Guarantor_count = Guarantor_count + 1;
			}
		}
	}
	//start
	/*JIRA ID: CTLZ-30993 [ ESign Fuzzy Match ]
 POC : Swathi
 Description: Fuzzy Match - signature_verification payload construction
 */
	info "Fuzzy Name Match";
	for each  app in applicants
	{
		email = "";
		gender = "";
		aadhar = "";
		dob = "";
		// 		info app;
		if(app.get("Applicants_Type") == "Applicant")
		{
			info "applicant";
			s_mob_no = phone;
			email = app_email;
			gender = app.get("Gender");
			aadhar = app.get("Aadhar_Last_4_Digits");
			dob = app.get("Date_of_Birth");
			if(loan_type.equalsIgnoreCase("Business Loan") && app.get("Constitution_Type") != "Sole Proprietor" && app.get("Constitution_Type") != null)
			{
				info app;
				targetPattern = app.get("Name_of_the_Key_Person_Authorised_Individual");
				info targetPattern;
				li = targetPattern.toList(" ");
				info li;
				info applicants;
				for each  record in applicants
				{
					info record.get("Applicants_Type");
					match = true;
					if(record.get("Applicants_Type") == "Co-applicant")
					{
						co = record.get("Co_Applicant_Name");
						info co;
						for each  keyword in li
						{
							if(!ifnull(co,"").toLowerCase().containsIgnorecase(keyword.toLowerCase()))
							{
								match = false;
								break;
							}
							info co;
							info keyword;
						}
					}
					if(match)
					{
						gender = record.get("Co_Applicant_Gender");
						aadhar = record.get("Aadhar_Last_4_Digits");
						dob = record.get("Co_App_Date_of_Birth");
					}
					// 					else{
					// 						gender = app.get("Gender");
					// 						aadhar = app.get("Aadhar_Last_4_Digits");
					// 						dob = app.get("Date_of_Birth");
					// 					}
					//info record;
				}
			}
		}
		else if(app.get("Applicants_Type") == "Co-applicant")
		{
			info "co-applicant";
			s_mob_no = app.get("Mobile_No");
			email = app.get("Personal_Email_ID");
			gender = app.get("Co_Applicant_Gender");
			aadhar = app.get("Last_4_digit_aadhar");
			dob = app.get("Co_App_Date_of_Birth");
		}
		else
		{
			info "guranter";
			s_mob_no = app.get("Mobile_No");
			email = app.get("Personal_Email_ID");
			gender = app.get("Guarantor_Gender");
			aadhar = app.get("Last_4_digit_aadhar");
			dob = app.get("Guarantor_Date_of_Birth");
		}
		// This should include any common conditions to all types
		conditions_list = list();
		//     conditions_list.add({
		//         "applicant Type": app.get("Applicants_Type"),
		//         "Applicant_Employment_Type": app.get("Applicant_Employment_Type"),
		//         "Constitution_Type": app.get("Constitution_Type"),
		//         "Facility_Type": app.get("Facility_Type"),
		//         "Loan_Type": app.get("Loan_Type")
		//     });
		// Dynamically add "aadhaar" condition based on its existence
		if(aadhar != null && aadhar != "")
		{
			conditions_list.add({"field":"aadhaar","match_type":"exact","value":aadhar});
		}
		// 		if(gender != null && gender != "")
		// 		{
		// 			conditions_list.add({"field":"gender","match_type":"exact","value":gender});
		// 		}
		if(dob != null && dob != "")
		{
			yob = dob.left(4);
			conditions_list.add({"field":"yob","match_type":"exact","value":yob});
		}
		// Check if conditions_list has any conditions before appending
		if(conditions_list.size() > 0)
		{
			if(post_sanction.get("Where_do_you_want_to_e_sign_the_loan_agreement") == "Send link to SMS")
			{
				signers_details.put(s_mob_no,{"abort_on_fail":false,"max_attempt":3,"rules":{{"operation":"AND","conditions":conditions_list}}});
			}
			else
			{
				signers_details.put(email,{"abort_on_fail":false,"max_attempt":3,"rules":{{"operation":"AND","conditions":conditions_list}}});
			}
			// Assign the constructed conditions to rules
			//signers_details.put(email,{"abort_on_fail":false,"max_attempt":3,"rules":{{"operation":"AND","conditions":conditions_list}}});
		}
	}
	info signers_details;
	//End
	stamp_duty = 0;
	cf_search = zoho.crm.searchRecords("Masters","((Master_for:equals:Charges Fees))");
	cf_search = cf_search.get(0).get("OPA_key_values").get("label");
	for each  c in recommendation.get("Charges_and_Fees_Detail")
	{
		if(ifnull(c.get("Charge_Name"),"").equalsIgnoreCase(cf_search.get("stamping_charges")))
		{
			stamp_duty = stamp_duty + c.get("Sanctioned_Charge_Amount_exclusive_of_GST");
		}
		else if(ifnull(c.get("Charge_Name"),"").equalsIgnoreCase(cf_search.get("processing_fees")))
		{
			esign_template.put("proc_fee_perc",c.get("Sanctioned_Charge_Rate") + "%");
			esign_template.put("proc_fee","Rs." + c.get("Sanctioned_Charge_Amount_exclusive_of_GST") + "/-");
			try 
			{
				esign_template.put("PF_String_LoanAmount",c.get("Sanctioned_Charge_Rate") + "% of the loan amount - Rs." + c.get("Sanctioned_Charge_Amount_exclusive_of_GST") + "/-");
			}
			catch (e)
			{
				emp = Map();
				emp.put("details",dmp);
				emp.put("error_message",e.toString());
				emp.put("action_performed","Esign_Integration > Template value checking.");
			}
			esign_template.put("pf_perc",c.get("Sanctioned_Charge_Rate") + "%");
		}
		else if(ifnull(c.get("Charge_Name"),"").equalsIgnoreCase(cf_search.get("document_fees")))
		{
			esign_template.put("doc_fee","Rs." + c.get("Sanctioned_Charge_Amount_exclusive_of_GST").round(0) + "/-");
		}
	}
	// 	esign_template.put("",loan.get("Loan_Purpose") );
	// 	Jayadurgaa - CTLZ-58907 start
	esign_template.put("mandate_bonus_charges","Rs.1500/-");
	// 	Sivaranjani added for collection_effort_charges - CTLZ-60192
	// 	CTLZ-64459 Start
	esign_template.put("collection_effort_charges","Rs.250/- + GST per visit");
	// 	CTLZ-64459 End
	// 	Jayadurgaa - CTLZ-58907 end
	esign_template.put("stamp_duty","Rs." + ifNull(stamp_duty,0) + "/-");
	esign_template.put("date",curr_date);
	esign_template.put("email_id",app_email);
	esign_template.put("purpose_of_loan",purpose);
	// 	Bajaj - Jayadurgaa start 
	esign_template.put("LifeInsurance_Amount","Rs." + ifNull(post_sanction.get("Sum_Assured_Credit"),0) + "/-");
	esign_template.put("LifeInsurance_Premium","Rs." + ifNull(post_sanction.get("Premium_Credit"),0) + "/-");
	esign_template.put("PersonalAccidentCover_Amount","Rs." + ifNull(post_sanction.get("Chola_MS_Sum_Assured_Credit"),0) + "/-");
	esign_template.put("PersonalAccidentCover_Premium","Rs." + ifNull(post_sanction.get("Additional_Premium"),0) + "/-");
	//Insurer Type - Muthu - CTLZ-46376
	try 
	{
		get_config_module = zoho.crm.searchRecords("Configuration_Module","(Name:equals:Insurance Template)");
		insurer_name_list = get_config_module.get(0).get("Input_JSON").toJSONList();
		Insurance_data = zoho.crm.searchRecords("Post_Sanction","(Loan_Application:equals:" + loan_id + ")");
		Insurer1_name = Insurance_data.get(0).get("Insurer");
		Insurer2_name = Insurance_data.get(0).get("Additional_Insurer");
		bajaj_Insurance1_type = Insurance_data.get(0).get("Insurance_Type");
		life_insurance_display = if(Insurer1_name == "Bajaj Life",insurer_name_list.get(1).getJSON(Insurer1_name).toJSONList().getJSON(bajaj_Insurance1_type),insurer_name_list.get(1).getJSON(Insurer1_name).getJSON("Value"));
		additional_insurance_display = insurer_name_list.get(1).getJSON(Insurer2_name).getJSON("Value");
		esign_template.put("Life_insurance_display",if(life_insurance_display == "","Life Insurance",life_insurance_display));
		esign_template.put("Additional_insurance_display",if(additional_insurance_display == "","Critical Illness and Personal Accident Cover",additional_insurance_display));
		// M Izzath Suhail Joint Policy holder start
		// 	{{LifeInsurance_Premium_Borrower}}
		// {{LifeInsurance_Premium_CoBorrower}
		info Insurance_data;
		Ins_data2 = Insurance_data.get(0);
		check_jointins = Ins_data2.get("Joint_Life_insurance");
		primary_life_premium = Ins_data2.get("Life_Insurance_Premium_Primary_applicant");
		info primary_life_premium;
		primary_life_id = Ins_data2.get("Primary_Insurance_Policy_Holder").get("id");
		info primary_life_id;
		info check_jointins;
		if(check_jointins == "No")
		{
			info applicants;
			for each  applicant in applicants
			{
				info applicant.get("id");
				if(applicant.get("id") == primary_life_id)
				{
					lifeins_app_type = applicant.get("Applicants_Type");
				}
			}
			info lifeins_app_type;
			if(lifeins_app_type == "Applicant")
			{
				info "s1";
				primary_life_premium = Ins_data2.get("Premium_Credit");
				esign_template.put("PrLife_Prm",primary_life_premium);
				esign_template.put("CoApLife_Prm","--");
			}
			else
			{
				info "s2";
				primary_life_premium = Ins_data2.get("Premium_Credit");
				esign_template.put("CoApLife_Prm",primary_life_premium);
				esign_template.put("PrLife_Prm","--");
			}
		}
		else
		{
			info "s3";
			coapp_life_premium = Ins_data2.get("Life_Insurance_Premium_Co_applicant");
			info coapp_life_premium;
			esign_template.put("PrLife_Prm",primary_life_premium);
			esign_template.put("CoApLife_Prm",coapp_life_premium);
		}
		// 	<td>{{PrLife_Prm}}</td>
		//                       <td>{{CoApLife_Prm}}</td>
		// 		Primary_Insurance_Policy_Holder
		// 		Joint_Insurance_Policy_Holder
		// 		return "";
		// M Izzath Suhail Joint Policy holder start
	}
	catch (e)
	{
		info "Error on Insurer type" + e.tostring();
	}
	//Insurer Type - Muthu - CTLZ-46376
	// Bajaj - Jayadurgaa end
	// 	old code - Jayadurgaa start 
	/*if(recommendation.get("Insurer").equalsIgnoreCase("HDFC"))
	{
		esign_template.put("LifeInsurance_Amount","Rs." + post_sanction.get("Sum_Assured_Credit") + "/-");
		esign_template.put("LifeInsurance_Premium","Rs." + post_sanction.get("Premium_Credit") + "/-");
	}
	else if(ifnull(recommendation.get("Additional_Insurer"),"").equalsIgnoreCase("HDFC"))
	{
		esign_template.put("LifeInsurance_Amount","Rs." + post_sanction.get("Sum_Assured_Credit") + "/-");
		esign_template.put("LifeInsurance_Premium","Rs." + post_sanction.get("Additional_Premium") + "/-");
	}
	if(recommendation.get("Insurer").equalsIgnoreCase("Chola MS"))
	{
		esign_template.put("PersonalAccidentCover_Amount","Rs." + post_sanction.get("Chola_MS_Sum_Assured_Credit") + "/-");
		esign_template.put("PersonalAccidentCover_Premium","Rs." + post_sanction.get("Premium_Credit") + "/-");
	}
	else if(ifnull(recommendation.get("Additional_Insurer"),"").equalsIgnoreCase("Chola MS"))
	{
		esign_template.put("PersonalAccidentCover_Amount","Rs." + post_sanction.get("Chola_MS_Sum_Assured_Credit") + "/-");
		esign_template.put("PersonalAccidentCover_Premium","Rs." + post_sanction.get("Additional_Premium") + "/-");
	}*/
	// 	old code - Jayadurgaa end
	esign_template.put("lead_id",application_no);
	esign_template.put("loan_emi","Rs." + recommendation.get("Sanctioned_EMI") + "/-");
	esign_template.put("loan_amount","Rs." + recommendation.get("Sanctioned_Loan_Amount") + "/-");
	esign_template.put("loan_roi",recommendation.get("Sanctioned_ROI") + "%");
	esign_template.put("date_of_agreement",curr_date);
	esign_template.put("dropline_amount","Rs." + recommendation.get("Sanctioned_Loan_Amount") + "/-");
	esign_template.put("borrower_email",app_email);
	esign_template.put("borrower_mobile",phone.subString(3));
	esign_template.put("login_fee","800");
	esign_template.put("mobile_number",phone);
	// 	Sivaranjani commented -  CTLZ- 61892
	// 	esign_template.put("loan_tenure",recommendation.get("Recommended_Tenure"));
	// 	jagathees hybrid Od start
	if(IsHybrid)
	{
		// 		Sivaranjani added for Hybrid OD - Moratorium period - Dynamic
		moratorium_period = ifnull(loan.get("Ownership"),"24").toNumber();
		info moratorium_period;
		esign_template.put("months_loan_tenure",moratorium_period);
		// 		Sivaranjani ended
		// 		Sivaranjani commented the below mentioned line for hybrid OD
		// 		esign_template.put("months_loan_tenure","24");
		// 		Sivaranjani added for Changes - CTLZ- 61892
		info recommendation.get("Recommended_Tenure");
		// 		Sivaranjani commented the below mentioned line
		// 		tenure_hybrid = recommendation.get("Recommended_Tenure").toNumber() - 24;
		tenure_hybrid = recommendation.get("Recommended_Tenure").toNumber() - moratorium_period;
		info tenure_hybrid;
		// 		Sivaranjani ended
		esign_template.put("tenure_hybrid",tenure_hybrid);
		esign_template.put("loan_tenure",recommendation.get("Recommended_Tenure"));
	}
	else
	{
		esign_template.put("loan_tenure",recommendation.get("Recommended_Tenure"));
	}
	// 	Sivaranjani ended
	// 	jagathees hybrid Od end
	templates = Map();
	templates.put("template_values",esign_template);
	template_list.add(templates);
	info "------------->" + sign_coordinates;
	//start of repayment schedule creation 
	header_data = Map();
	header_data.put("X-SERVICE-NAME","ZohoCRM");
	header_data.put("X-SERVICE-ORG","60023672997");
	//info header_data;
	details = Map();
	repay_cf_req = Map();
	repay_cf_req.put("rec_id",recommendation_id);
	// 	hybrid OD jagathees start
	if(loan.get("Facility_Type") == "Term Loan")
	{
		repay_cf_resp = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/functions/prepare_repayment_request/actions/execute?auth_type=oauth&request=" + repay_cf_req
			type :POST
			connection:"zohocrmall"
		];
		info repay_cf_resp;
		if(repay_cf_resp.get("code") == "success")
		{
			repay_cf_resp = repay_cf_resp.get("details").get("output").toMap();
			if(repay_cf_resp.get("status") == true)
			{
				details = repay_cf_resp.get("details");
			}
		}
		urlval = "https://phonebridge.zoho.in/bfsibridge/v1/features/REPAYMENT_SCHEDULE/actions/execute";
		execute = Map();
		execute.put("consent_obtained",true);
		execute.put("details",details);
		lt = List();
		lt.add("execution_path");
		body = Map();
		body.put("data",execute);
		body.put("include",lt);
		//info body
		response = invokeurl
		[
			url :urlval
			type :POST
			parameters:body.toString()
			headers:header_data
			connection:"bfsibridgeusingoauth"
			content-type:"application/json"
		];
		info "response:" + response;
		schedule = response.get("data").get("execution_path").get(0).get("response").get("response_body").get("schedules").get("repayment_schedules");
	}
	else
	{
		rps_request = Map();
		rps_request.put("loan_id",loan.get("id"));
		rps_request.put("id",recommendation_id);
		rfs_cf_resp = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/functions/repayment_schedule_kfs/actions/execute?auth_type=oauth&rps_request=" + rps_request
			type :POST
			connection:"zohocrmall"
		];
		schedule = rfs_cf_resp.get("details").get("output").toMap().get("repayment_schedules");
	}
	// 	hybrid OD jagathees end
	loggermap = Map();
	loggermap.put("Request_Time",zoho.currenttime);
	repayment_schedule_arr = List();
	for each  sc in schedule
	{
		temp_val = Map();
		temp_val.put("dueDate",sc.get("duedate").remove(".0"));
		temp_val.put("openingPrincipal",sc.get("opening_balance").remove(".0"));
		temp_val.put("installment",sc.get("emi_amount").remove(".0"));
		temp_val.put("principal",sc.get("principal_paid").remove(".0"));
		temp_val.put("intrest",sc.get("interest_paid").remove(".0"));
		// 	jagathees hybrid Od start
		if(IsHybrid)
		{
			temp_val.put("effectiveRate",sc.get("days"));
		}
		else
		{
			temp_val.put("effectiveRate",recommendation.get("Sanctioned_ROI") + " / 30");
		}
		// 	jagathees hybrid Od end
		repayment_schedule_arr.add(temp_val);
	}
	esign_template.put("repaymentSchedule",repayment_schedule_arr);
	// repayment first date
	firstduedate = schedule.get(0).get("duedate").remove(".0");
	esign_template.put("firstduedate",firstduedate.todate());
	// -CTLZ-42971 - code start code updated by muthuraj
	page_settings = Map();
	productFlag = if(loan.get("Loan_Product_Type").equalsIgnoreCase("Business Loan") && loan.get("Constitution_Type").equalsIgnoreCase("Sole Proprietor"),true,false);
	Sub_Loan_Type = ifnull(loan.get("Sub_Loan_Type"),"");
	forFlag = if(Sub_Loan_Type.equalsIgnoreCase("BL SENP Individual"),false,true);
	info "forFlag : " + forFlag;
	page_settings.put("show_footer",productFlag && forFlag);
	esign_template.put("page-settings",page_settings);
	info esign_template;
	// -CTLZ-42971 - code start code updated by muthuraj
	//Start- New Esign Generate docuemnt API
	data_map = Map();
	data_map.put("consent_obtained",true);
    info esign_template;
	data_map.put("details",esign_template);
	include_list = List();
	include_list.add("execution_path");
	finalDetails = Map();
	finalDetails.put("data",data_map);
	finalDetails.put("include",include_list);
	info "finalDetails-------------" + finalDetails;
	// 	urlval = "https://phonebridge.zoho.in/bfsibridge/v1/features/CHOLA_INTERNAL/actions/generate_document";
	get_api_domain_wso2 = zoho.crm.getOrgVariable("Local_Onprem_WSO2");
	urlval = "https://" + get_api_domain_wso2 + ".chola.murugappa.com/bridgeletterapi/1.0.0/letter/generate";
	loggermap = Map();
	loggermap.put("Request_Time",zoho.currenttime);
	esign_gen_header_data = Map();
	esign_gen_header_data.put("Authorization",standalone.get_api_token(get_api_domain_wso2));
	info urlval;
	info esign_gen_header_data;
	response = invokeurl
	[
		url :urlval
		type :POST
		parameters:esign_template.toString()
		headers:esign_gen_header_data
		content-type:"application/json"
	];
	info response;
	loggermap.put("Response_Time",zoho.currenttime);
	loggermap.put("Application_Number",application_no);
	loggermap.put("API","Esign Generate document");
	loggermap.put("Name","Esign Generate document");
	loggermap.put("Response",response.toString());
	loggermap.put("Request",esign_template.toString());
	loggermap.put("API_triggered_user",{"id":userid});
	loggermap.put("Loan_Application",{"id":loan_id});
	loggermap.put("Loan_Application_ID",loan_id.toString());
	loggermap.put("API_Call_Status","Success");
	loggermap.put("Deluge_Function_Name","Esign_Integration");
	info zoho.crm.createRecord("Logger",loggermap);
	//End- New Esign Generate docuemnt API
	// Start - DMS 
	return_message = "";
	post_update = Map();
	info ">>>>>>>>>>>>>>> " + response;
	if(ifnull(response.get("data").get("dmsId"),"") != "")
	{
		dms_id = response.get("data").get("dmsId");
		// CTLZ-40968 ---  Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) --- COde updated by Muthuraj
		dms_id_array = List();
		dms_id_array.add(dms_id);
		// Generating the Additional documents 
		Coordinates_payload = Map();
		Coordinates_payload.put("action","Merge");
		Coordinates_payload.put("document_size",0);
		Coordinates_payload.put("Coordinate_number",0);
		info Coordinates_payload;
		// 		if(post_sanction.get("Chola_MS_Sum_Assured_Credit") > 0 || post_sanction.get("Sum_Assured_Credit") > 0)
		// 		{
		DMSIDResponce = standalone.CSEL_MERGE_CO_ORDINATES_E_SIGN(loan_id,Coordinates_payload);
		if(DMSIDResponce.len() > 0)
		{
			dms_id_array.add(DMSIDResponce);
			//merging the PDF with Insurance
			data_payload = Map();
			data_payload.put("dmsSet",dms_id_array);
			MERGE_DOC_ID = standalone.CSEL_GENERIC_API_CALL("/v1/features/CHOLA_INTERNAL/actions/merge_pdfs",data_payload.tomap());
			info MERGE_DOC_ID;
			MERGE_DOC_ID = MERGE_DOC_ID.get("error").get("data").get("dmsId");
		}
		else
		{
			MERGE_DOC_ID = dms_id;
		}
		MERGE_DOC_ID = if(MERGE_DOC_ID.len() > 0,MERGE_DOC_ID,dms_id);
		info MERGE_DOC_ID;
		// CTLZ-40968 ---  Enhancement | OPS requirement - ZOHO LOS ( Reduction of Paper / Print out usage ) --- COde updated by Muthuraj
		if(mode == "Physical")
		{
			return MERGE_DOC_ID;
		}
		details = Map();
		details.put("dms_id",MERGE_DOC_ID);
		data = Map();
		data.put("consent_obtained",true);
		data.put("mode","sync");
		data.put("details",details);
		include = List();
		body = Map();
		body.put("data",data);
		body.put("include",include);
		urlval = "https://phonebridge.zoho.in/bfsibridge/v1/features/DMS/actions/download_image";
		loggermap = Map();
		loggermap.put("Request_Time",zoho.currenttime);
		dms_get_response = invokeurl
		[
			url :urlval
			type :POST
			parameters:body.toString()
			headers:header_data
			connection:"bfsibridgeusingoauth"
			content-type:"application/json"
		];
		loggermap.put("Response_Time",zoho.currenttime);
		loggermap.put("API","Esign Download image");
		loggermap.put("Name","Esign Download image");
		loggermap.put("Application_Number",application_no);
		loggermap.put("Response",response.toString());
		loggermap.put("API_triggered_user",{"id":userid});
		loggermap.put("Loan_Application",{"id":loan_id});
		loggermap.put("Loan_Application_ID",loan_id.toString());
		loggermap.put("API_Call_Status","Success");
		loggermap.put("Deluge_Function_Name","Esign_Integration");
		info zoho.crm.createRecord("Logger",loggermap);
		// response capture in logger
		responsetFile = dms_get_response.toFile("API Reponse.json");
		responsetFile.setParamName("file");
		response_file = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/files"
			type :POST
			files:responsetFile
			connection:"zohocrmall"
		];
		downloadimagefileid = response_file.get("data").get(0).get("details").get("id");
		loggermap.put("API_Response_File",{{"file_id":downloadimagefileid}});
		//info dms_get_response;
		if(dms_get_response.get("data").get("execution_status") == "executed")
		{
			info "1------------";
			if(dms_get_response.get("data").get("result") != null)
			{
				Esign_file_base_64 = dms_get_response.get("data").get("result").get("file").get("content");
				return_message = "";
				digio_map = Map();
				digio_map.put("signers",signers);
				digio_map.put("signature_verification",signers_details);
				digio_map.put("sign_coordinates",sign_coordinates);
				digio_map.put("expire_in_days",10);
				digio_map.put("display_on_page","custom");
				digio_map.put("notify_signers",true);
				digio_map.put("send_sign_link",true);
				digio_map.put("file_name","Esign_" + application_no + ".pdf");
				digio_map.put("file_data",Esign_file_base_64);
				//digio_map.put("file_data","");
				//info "2------------" + digio_map;
				// Sample signers added for test
				// 			digio_map.put("signers",{{"identifier":"sasikalai@chola.murugappa.com","name":"Signer 1","sign_type":"aadhaar","reason":"nothing"}});
				// 			digio_map.put("sign_coordinates",{"sasikalai@chola.murugappa.com":{"1":{{"llx":380.5,"lly":696.41,"urx":540.81,"ury":737.01}},"2":{{"llx":148.14,"lly":784.73,"urx":308.46,"ury":825.33}}}});
				//End - DMS 
				//Start - Upload docuement
				digio_data = Map();
				digio_data.put("consent_obtained",true);
				digio_data.put("details",digio_map);
				digio_final_map = Map();
				digio_final_map.put("data",digio_data);
				digio_final_map.put("include",{"execution_path"});
				digio_header_data = Map();
				digio_header_data.put("X-SERVICE-NAME","ZohoCRM");
				digio_header_data.put("X-SERVICE-ORG","60023672997");
				digio_url = "https://phonebridge.zoho.in/bfsibridge/v1/features/CHOLA_INTERNAL/actions/digio_upload_document";
				loggermap = Map();
				loggermap.put("Request_Time",zoho.currenttime);
				digio_resp = invokeurl
				[
					url :digio_url
					type :POST
					parameters:digio_final_map.toString()
					headers:digio_header_data
					connection:"bfsibridgeusingoauth"
					content-type:"application/json"
				];
				//info "digio_resp------------" + digio_resp;
				loggermap.put("Response_Time",zoho.currenttime);
				loggermap.put("API","Esign Upload Pdf");
				loggermap.put("Name","Esign Upload Pdf");
				loggermap.put("Application_Number",application_no);
				// 			loggermap.put("Response",digio_resp.toString());
				responsetFile = digio_resp.toFile("API Reponse.json");
				responsetFile.setParamName("file");
				response_file = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/files"
					type :POST
					files:responsetFile
					connection:"zohocrmall"
				];
				downloadimagefileid = response_file.get("data").get(0).get("details").get("id");
				loggermap.put("API_Response_File",{{"file_id":downloadimagefileid}});
				loggermap.put("API_triggered_user",{"id":userid});
				loggermap.put("Loan_Application",{"id":loan_id});
				loggermap.put("Loan_Application_ID",loan_id.toString());
				loggermap.put("Deluge_Function_Name","Esign_Integration");
				//Nisha - 18-FEB-2025 - CTLZ-30900 - code Start
				//info digio_resp;
				if(digio_resp.get("status") != 'error')
				{
					//swathi --start
					//handling send back scnerio 
					checklist_index = list();
					values_list = list();
					// 					info digio_resp;
					// 					info digio_resp.get("data").get("execution_path").get(0).get("response").get("response_body");
					agreement_status = digio_resp.get("data").get("execution_path").get(0).get("response").get("response_body");
					pki_signature_details = agreement_status.get("signing_parties");
					info pki_signature_details;
					for each  signing_parties in pki_signature_details
					{
						applicant_type = "";
						save_signername = "";
						save_signerstatus = signing_parties.get("status");
						signingPartyName = signing_parties.get("name");
						for each  applicant in applicants
						{
							//info checklist_index;
							if(checklist_index.contains(applicant.get("id")))
							{
								//info applicant.get("id");
							}
							else
							{
								first_name = applicant.get("First_Name1");
								last_name = applicant.get("Last_Name");
								middle_name = applicant.get("Middle_Name");
								name = "";
								if(first_name != null)
								{
									name = first_name + " ";
								}
								if(middle_name != null)
								{
									name = name + middle_name + " ";
								}
								if(last_name != null)
								{
									name = name + last_name;
								}
								full_name = ifnull(applicant.get("Full_Name"),"");
								if(name.length() > full_name.length())
								{
									signer_name = name;
								}
								else
								{
									signer_name = full_name;
								}
								info signer_name;
								if(applicant.get("Applicants_Type") == "Applicant" && applicant.get("Constitution_Type") != "Sole Proprietor" && applicant.get("Constitution_Type") != null)
								{
									signer_name = applicant.get("Name_of_the_Key_Person_Authorised_Individual");
								}
								info signer_name;
								if(signingPartyName != null && signer_name.trim().toLowerCase() == signingPartyName.trim().toLowerCase())
								{
									applicant_type = applicant.get("Applicants_Type");
									//info applicant_type;
									checklist_index.add(applicant.get("id"));
									save_signername = signer_name;
									break;
								}
							}
						}
						esign_status = Map();
						esign_status.put("Signer_Name_in_LOS",save_signername);
						esign_status.put("Document_Status",signing_parties.get('status'));
						esign_status.put("Applicant_type",applicant_type);
						values_list.add(esign_status);
					}
					info values_list;
					post_update.put("Esign_status_api_response",values_list);
					post_update.put("Esign_Status",digio_resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("agreement_status"));
					//swathi --end
					post_update.put("agreement_status",digio_resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("agreement_status"));
					////Nisha - 18-FEB-2025 - CTLZ-30900 - code start
					post_update.put("Esign_Request_Doc_Id",digio_resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("id"));
					// End - Upload PDF API 
					loggermap.put("API_Call_Status","Success");
					// 		info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
					info response;
					// 					loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
					return_message = "Link sent successfully to customer!";
				}
				else
				{
					loggermap.put("API_Call_Status","Failed");
					return_message = "Esign API failed!-";
				}
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
				return_message = "Unable to send Esign Document. Please contact administrator!";
			}
		}
		else
		{
			loggermap.put("API_Call_Status","Failed");
			return_message = "Esign API failed!--";
		}
	}
	else
	{
		loggermap.put("API_Call_Status","Failed");
		return_message = "Esign API failed!---";
	}
	post_update.put("Signed_Agreement_DMS_ID","");
	post_update.put("E_Sign_Request_Changed",false);
	post_update.put("Resend_Count","4");
	//added by prathiba for CTLZ-37025
	info "Post Update" + post_update;
	info "update rec:" + zoho.crm.updateRecord("Post_Sanction",id,post_update);
	info zoho.crm.createRecord("Logger",loggermap);
}
catch (e)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed","Esign_Integration > Overall Catch.");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
return return_message;
}
